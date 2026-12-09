export type ModelFamily = "llm" | "lcm" | "lam" | "moe" | "vlm" | "slm" | "mlm" | "sam";
export type ModelStatus = "registered" | "planned" | "gated" | "research-only" | "disabled" | "needs-key";
export interface ModelCandidate {
  id: string;
  provider: string;
  license: string;
  weights?: "open" | "api" | "gated";
  harness?: string;
  tier?: "local" | "cloud";
  runtime?: "ollama" | "api" | "none";
  ollama_tag?: string;
  requires_env?: string;
  status: ModelStatus;
}
export interface ModelFamilyEntry {
  name: string;
  role: string;
  router_key: string;
  candidates: ModelCandidate[];
}
export interface ModelZoo {
  schema_version: string;
  updated: string;
  policy: { default_license_class: string; research_only_families: string[]; gated_models_disabled: boolean };
  families: Record<ModelFamily, ModelFamilyEntry>;
  routing: { default_family: ModelFamily; policy_engine: string; dashboard_page: string; n8n_nodes_package: string };
}
export interface RouteDecision {
  family: ModelFamily;
  model_id: string;
  reason: string;
  gated: boolean;
}
