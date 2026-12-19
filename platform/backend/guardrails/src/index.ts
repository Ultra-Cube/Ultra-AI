// Ultra-AI Guardrails MVP module — input/output policy checks.
export interface GuardrailCheck {
  name: string;
  check(input: string): { ok: boolean; reason?: string };
}
export const builtinChecks: GuardrailCheck[] = [
  {
    name: 'non-empty',
    check: (s) => ({ ok: s.trim().length > 0, reason: 'empty input' }),
  },
];
export const GUARDRAILS_VERSION = '0.1.0';
