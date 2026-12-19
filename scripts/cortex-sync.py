#!/usr/bin/env python3
# ╔══════════════════════════════════════════════════════════════════════════╗
# ║                                                                          ║
# ║   ██╗   ██╗ ██╗     ███████╗ ██████╗   █████╗            █████╗  ██╗     ║
# ║   ██║   ██║ ██║    ╚══██╔══╝ ██╔══██╗ ██╔══██╗          ██╔══██╗ ██║     ║
# ║   ██║   ██║ ██║       ██║    ██████╔╝ ███████║          ███████║ ██║     ║
# ║  ╚██╗   ██╔╝██║       ██║    ██╔══██║ ██╔══██║          ██╔══██║ ██║     ║
# ║    ╚████╔╝  ███████╗  ██║    ██║  ██║ ██║  ██║          ██║  ██║ ██║     ║
# ║     ╚═══╝   ╚══════╝  ╚═╝    ╚═╝  ╚═╝ ╚═╝  ╚═╝          ╚═╝  ╚═╝ ╚═╝     ║
# ║                                                                          ║
# ║ Project   : Ultra AI — Proprietary AI Platform                           ║
# ║ Developer : Ultra Cube Tech — ucubetech.com                              ║
# ║ Team      : Ultra Zone Team — ultra-zone.ucubetech.com                   ║
# ║ GitHub Org: github.com/Ultra-Cube                                        ║
# ║ Repository: github.com/Ultra-Cube/Ultra-AI                               ║
# ║ Copyright : (c) Ultra Cube Tech — All rights reserved                    ║
# ║ [UCUBETECH-COPYRIGHT]                                                    ║
# ║                                                                          ║
# ╚══════════════════════════════════════════════════════════════════════════╝

"""Sync the Ultra-AI Brain-Stack graph into a dedicated Cortex store.

Reads  GET {UA_API}/brain-stack/graph and GET /brain-stack/memory-file?path=
Writes Cortex's PostgreSQL schema (memories / entities / relationships /
memory_entities) in the database named by CORTEX_ULTRA_DATABASE_URL.

Why direct SQL: Cortex's own ingestion tools (remember, ingest_*) compute
embeddings with sentence-transformers (torch, multi-GB). That stack is not
installed on this host, so rows are written straight into Cortex's
documented schema with embedding = NULL. The schema itself is created from
Cortex's own DDL (mcp_server.infrastructure.pg_schema.get_all_ddl).

Mapping
  memory node (file)   -> memories row (content = file text) + a 'document'
                          entity linked through memory_entities
  memory node (group)  -> 'memory-group' entity
  skill/agent/team/component/engine node -> entity of that type
  every graph edge     -> relationships row (relationship_type = edge kind)

Idempotent: ids derive from the Ultra-AI node id (crc32), rows are upserted,
and rows from earlier syncs that vanished from the graph are deleted. The
set of synced ids lives in table ultra_sync_keys.

Usage (run with the cortex-viz venv):
  cortex-sync.py --migrate     create/upgrade the Cortex schema, then sync
  cortex-sync.py               sync only
  cortex-sync.py --dry-run     fetch + map, print counts, no database access
"""
from __future__ import annotations

import argparse
import json
import os
import sys
import urllib.parse
import urllib.request
import zlib

UA_API = os.environ.get("UA_API", "http://127.0.0.1:4000").rstrip("/")
DB_URL = os.environ.get("CORTEX_ULTRA_DATABASE_URL", "")
CORTEX_SRC = os.environ.get("CORTEX_SRC", "")  # path to the cortex checkout
MAX_CONTENT = 20000  # chars kept per memory
SOURCE = "ultra-ai-sync"


def http_json(path: str):
    with urllib.request.urlopen(UA_API + path, timeout=30) as r:
        return json.loads(r.read().decode("utf-8", "replace"))


def stable_id(key: str) -> int:
    """Deterministic positive 31-bit id from the Ultra-AI node id."""
    return (zlib.crc32(key.encode("utf-8")) & 0x7FFFFFFF) or 1


def build_rows(graph: dict):
    """Map the Brain-Stack graph to Cortex rows. Pure function (no I/O except file fetch)."""
    memories, entities, rels, mem_ent = [], [], [], []
    ids: dict[str, int] = {}
    seen: dict[int, str] = {}

    def claim(prefix: str, node_id: str) -> int:
        eid = stable_id(prefix + node_id)
        if eid in seen and seen[eid] != prefix + node_id:
            raise SystemExit(f"id collision: {node_id} vs {seen[eid]}")
        seen[eid] = prefix + node_id
        return eid

    for n in graph["nodes"]:
        nid, typ, meta = n["id"], n["type"], n.get("meta") or {}
        label, group = n.get("label", nid), n.get("group", "")
        if typ == "memory":
            path = meta.get("path")
            if not path:  # synthetic group node
                ids[nid] = claim("e:", nid)
                entities.append((ids[nid], label, "memory-group", group))
                continue
            try:
                f = http_json("/brain-stack/memory-file?path=" + urllib.parse.quote(path))
                text = f.get("text", "")
            except Exception as exc:  # keep the node, note the failure
                text = f"(content unavailable: {exc})"
            text = text.replace("\x00", "")[:MAX_CONTENT] or f"(empty file {path})"
            mid = claim("m:", nid)
            ids[nid] = claim("e:", nid)
            memories.append((mid, f"# {path}\n\n{text}", group, path, meta.get("bytes") or len(text)))
            entities.append((ids[nid], path, "document", group))
            mem_ent.append((mid, ids[nid]))
        else:
            ids[nid] = claim("e:", nid)
            entities.append((ids[nid], label, typ, group))

    seen_rel = set()
    for e in graph["edges"]:
        s, t, k = ids.get(e["from"]), ids.get(e["to"]), e.get("kind", "links")
        if s is None or t is None or (s, t, k) in seen_rel:
            continue
        seen_rel.add((s, t, k))
        rels.append((s, t, k))
    return memories, entities, rels, mem_ent


def migrate(conn) -> None:
    if not CORTEX_SRC:
        raise SystemExit("CORTEX_SRC (path to the cortex checkout) is required for --migrate")
    sys.path.insert(0, CORTEX_SRC)
    from mcp_server.infrastructure.pg_schema import get_all_ddl  # Cortex's own DDL

    conn.autocommit = True
    n = 0
    for stmt in get_all_ddl():
        conn.execute(stmt)
        n += 1
    print(f"migrate: applied {n} Cortex DDL statements")


def sync(conn, memories, entities, rels, mem_ent) -> None:
    import psycopg.types.json as pj

    conn.autocommit = False
    with conn.transaction():
        conn.execute(
            "CREATE TABLE IF NOT EXISTS ultra_sync_keys "
            "(kind TEXT NOT NULL, id INTEGER NOT NULL, PRIMARY KEY (kind, id))"
        )
        for mid, content, domain, path, nbytes in memories:
            imp = min(1.0, 0.4 + (nbytes or 0) / 40000.0)
            conn.execute(
                """INSERT INTO memories
                   (id, content, tags, source, domain, directory_context, store_type,
                    consolidation_stage, importance, heat_base, source_attribution,
                    capture_origin, write_class, is_protected, no_decay)
                   VALUES (%s,%s,%s,%s,%s,%s,'semantic','consolidated',%s,1.0,
                           'ultra-ai brain-stack','ultra-ai-sync','derived',TRUE,TRUE)
                   ON CONFLICT (id) DO UPDATE SET content=EXCLUDED.content, tags=EXCLUDED.tags,
                     domain=EXCLUDED.domain, directory_context=EXCLUDED.directory_context,
                     importance=EXCLUDED.importance""",
                (mid, content, pj.Jsonb(["ultra-ai", "brain-stack", domain]), SOURCE, domain, path, imp),
            )
        for eid, name, typ, domain in entities:
            conn.execute(
                """INSERT INTO entities (id, name, type, domain, origin)
                   VALUES (%s,%s,%s,%s,'text_concept')
                   ON CONFLICT (id) DO UPDATE SET name=EXCLUDED.name, type=EXCLUDED.type,
                     domain=EXCLUDED.domain, archived=FALSE""",
                (eid, name, typ, domain),
            )
        # relationships have a serial id: replace the synced set wholesale
        conn.execute(
            "DELETE FROM relationships WHERE source_entity_id IN "
            "(SELECT id FROM ultra_sync_keys WHERE kind='entity')"
        )
        for s, t, k in rels:
            conn.execute(
                "INSERT INTO relationships (source_entity_id, target_entity_id, relationship_type, weight) "
                "VALUES (%s,%s,%s,1.0)",
                (s, t, k),
            )
        for mid, eid in mem_ent:
            conn.execute(
                "INSERT INTO memory_entities (memory_id, entity_id) VALUES (%s,%s) ON CONFLICT DO NOTHING",
                (mid, eid),
            )
        # drop rows from earlier syncs that left the graph
        cur_m = [m[0] for m in memories] or [0]
        cur_e = [e[0] for e in entities] or [0]
        conn.execute(
            "DELETE FROM memories WHERE id IN (SELECT id FROM ultra_sync_keys WHERE kind='memory') "
            "AND NOT (id = ANY(%s))", (cur_m,))
        conn.execute(
            "DELETE FROM relationships WHERE source_entity_id IN "
            "(SELECT id FROM ultra_sync_keys WHERE kind='entity') AND NOT (source_entity_id = ANY(%s))", (cur_e,))
        conn.execute(
            "DELETE FROM relationships WHERE target_entity_id IN "
            "(SELECT id FROM ultra_sync_keys WHERE kind='entity') AND NOT (target_entity_id = ANY(%s))", (cur_e,))
        conn.execute(
            "DELETE FROM entities WHERE id IN (SELECT id FROM ultra_sync_keys WHERE kind='entity') "
            "AND NOT (id = ANY(%s))", (cur_e,))
        conn.execute("DELETE FROM ultra_sync_keys")
        for mid in cur_m:
            if mid:
                conn.execute("INSERT INTO ultra_sync_keys VALUES ('memory', %s)", (mid,))
        for eid in cur_e:
            if eid:
                conn.execute("INSERT INTO ultra_sync_keys VALUES ('entity', %s)", (eid,))
        conn.execute("SELECT setval(pg_get_serial_sequence('memories','id'), GREATEST((SELECT MAX(id) FROM memories),1))")
        conn.execute("SELECT setval(pg_get_serial_sequence('entities','id'), GREATEST((SELECT MAX(id) FROM entities),1))")
    print(
        f"sync: memories={len(memories)} entities={len(entities)} "
        f"relationships={len(rels)} memory_entities={len(mem_ent)}"
    )


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--migrate", action="store_true", help="apply Cortex DDL first")
    ap.add_argument("--dry-run", action="store_true", help="map only, no database access")
    args = ap.parse_args()

    graph = http_json("/brain-stack/graph")
    rows = build_rows(graph)
    if args.dry_run:
        print("dry-run: memories=%d entities=%d relationships=%d memory_entities=%d" % tuple(len(r) for r in rows))
        return 0
    if not DB_URL:
        print("CORTEX_ULTRA_DATABASE_URL is not set", file=sys.stderr)
        return 2
    import psycopg

    with psycopg.connect(DB_URL, connect_timeout=10) as conn:
        if args.migrate:
            migrate(conn)
        sync(conn, *rows)
    return 0


if __name__ == "__main__":
    sys.exit(main())
