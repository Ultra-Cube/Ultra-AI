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

"""Run: python3 -m unittest brain-stack/agents/plugins/hermes/ultra-state/test_ultra_state.py"""
import importlib.util
import json
import os
import threading
import unittest
from http.server import BaseHTTPRequestHandler, HTTPServer

_spec = importlib.util.spec_from_file_location(
    "ultra_state", os.path.join(os.path.dirname(os.path.abspath(__file__)), "__init__.py")
)
us = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(us)


class _H(BaseHTTPRequestHandler):
    def do_GET(self):  # noqa: N802
        if self.path == "/engines/matrix":
            body = json.dumps({"connected": True, "engines": []}).encode()
            self.send_response(200)
        else:
            body = b'{"error":"nope"}'
            self.send_response(404)
        self.send_header("Content-Type", "application/json")
        self.end_headers()
        self.wfile.write(body)

    def log_message(self, *a):  # silence
        pass


class _Ctx:
    def __init__(self):
        self.tools = []

    def register_tool(self, **kw):
        self.tools.append(kw)


class UltraStateTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.srv = HTTPServer(("127.0.0.1", 0), _H)
        threading.Thread(target=cls.srv.serve_forever, daemon=True).start()
        os.environ["ULTRA_CORE_API_URL"] = f"http://127.0.0.1:{cls.srv.server_port}"

    @classmethod
    def tearDownClass(cls):
        cls.srv.shutdown()

    def test_register(self):
        ctx = _Ctx()
        us.register(ctx)
        self.assertEqual([t["name"] for t in ctx.tools], ["ultra_state"])
        self.assertEqual(ctx.tools[0]["schema"]["parameters"]["required"], ["section"])

    def test_ok(self):
        out = json.loads(us.handle_ultra_state({"section": "engines"}))
        self.assertTrue(out["ok"])
        self.assertTrue(out["data"]["connected"])

    def test_http_error(self):
        out = json.loads(us.handle_ultra_state({"section": "teams"}))
        self.assertFalse(out["ok"])
        self.assertIn("404", out["error"])

    def test_unknown_section(self):
        out = json.loads(us.handle_ultra_state({"section": "../etc/passwd"}))
        self.assertFalse(out["ok"])

    def test_unreachable(self):
        os.environ["ULTRA_CORE_API_URL"] = "http://127.0.0.1:1"
        try:
            out = json.loads(us.handle_ultra_state({"section": "health"}))
        finally:
            os.environ["ULTRA_CORE_API_URL"] = f"http://127.0.0.1:{self.srv.server_port}"
        self.assertFalse(out["ok"])


if __name__ == "__main__":
    unittest.main()
