// n8n custom node: route a task to a Model Zoo family via platform/backend/model-zoo.
// STUB — wire to ModelZooRegistry once service transport is defined (P7 facade).
import type { INodeType, INodeTypeDescription } from "n8n-workflow";
export class UltraAiModelZoo implements INodeType {
  description: INodeTypeDescription = {
    displayName: "Ultra AI Model Zoo",
    name: "ultraAiModelZoo",
    group: ["transform"],
    version: 1,
    description: "Route task to Ultra-AI model family (llm/lcm/lam/moe/vlm/slm/mlm/sam)",
    defaults: { name: "Ultra AI Model Zoo" },
    inputs: ["main"],
    outputs: ["main"],
    properties: [
      { displayName: "Family", name: "family", type: "options", required: true,
        options: ["llm","lcm","lam","moe","vlm","slm","mlm","sam"].map(v => ({ name: v, value: v })) },
      { displayName: "Prefer Offline", name: "preferOffline", type: "boolean", default: false },
    ],
  };
  async execute(): Promise<never> { throw new Error("STUB: transport wiring pending P7"); }
}
