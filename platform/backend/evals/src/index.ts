// Ultra-AI Evals MVP module — dataset, metric, runner contract.
export interface EvalCase {
  id: string;
  input: unknown;
  expected?: unknown;
}
export interface Metric {
  name: string;
  score(output: unknown, expected?: unknown): number;
}
export interface EvalRunner {
  run(cases: EvalCase[], metrics: Metric[]): Promise<Record<string, number>>;
}
export const EVALS_VERSION = '0.1.0';
