/**
 * One per-type palette for every Brain-Stack view: the 2D map, the 3D view and
 * Agent Mirror (which receives node.color from core-api). Keep in sync with
 * TYPE_COLORS in platform/backend/core-api/src/services/brain/graph-builder.ts.
 */
export const BRAIN_TYPE_COLORS = {
  memory: '#3fb950',
  skill: '#f97316',
  agent: '#fb923c',
  team: '#fbbf24',
  component: '#58a6ff',
  engine: '#a371f7',
} as const;
