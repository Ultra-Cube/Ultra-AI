// ╔══════════════════════════════════════════════════════════════════════════╗
// ║                                                                          ║
// ║   ██╗   ██╗ ██╗     ███████╗ ██████╗   █████╗            █████╗  ██╗     ║
// ║   ██║   ██║ ██║    ╚══██╔══╝ ██╔══██╗ ██╔══██╗          ██╔══██╗ ██║     ║
// ║   ██║   ██║ ██║       ██║    ██████╔╝ ███████║          ███████║ ██║     ║
// ║  ╚██╗   ██╔╝██║       ██║    ██╔══██║ ██╔══██║          ██╔══██║ ██║     ║
// ║    ╚████╔╝  ███████╗  ██║    ██║  ██║ ██║  ██║          ██║  ██║ ██║     ║
// ║     ╚═══╝   ╚══════╝  ╚═╝    ╚═╝  ╚═╝ ╚═╝  ╚═╝          ╚═╝  ╚═╝ ╚═╝     ║
// ║                                                                          ║
// ║ Project   : Ultra AI — Proprietary AI Platform                           ║
// ║ Developer : Ultra Cube Tech — ucubetech.com                              ║
// ║ Team      : Ultra Zone Team — ultra-zone.ucubetech.com                   ║
// ║ GitHub Org: github.com/Ultra-Cube                                        ║
// ║ Repository: github.com/Ultra-Cube/Ultra-AI                               ║
// ║ Copyright : (c) Ultra Cube Tech — All rights reserved                    ║
// ║ [UCUBETECH-COPYRIGHT]                                                    ║
// ║                                                                          ║
// ╚══════════════════════════════════════════════════════════════════════════╝

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

import Fastify, { type FastifyInstance } from 'fastify';

import { openAiCompatRoutes } from './openai-compat.routes';

const ZOO = [
  'families:',
  '  llm:',
  '    candidates:',
  '      - { id: llama3.2-1b, provider: meta, license: llama, weights: open, harness: offline, tier: local, runtime: ollama, ollama_tag: "llama3.2:1b", status: registered }',
  '      - { id: gpt-cloud, provider: openai, license: prop, tier: cloud, runtime: api, requires_env: ULTRA_TEST_NO_KEY, status: needs-key }',
  '  vlm:',
  '    candidates:',
  '      - { id: vlm-x, provider: research, license: research-only, status: research-only }',
].join('\n');

const SSE =
  'data: {"choices":[{"delta":{"content":"hi"}}]}\n\ndata: [DONE]\n\n';

describe('openai-compat routes', () => {
  let root: string;
  let app: FastifyInstance;
  let calls: { url: string; body: Record<string, unknown> }[];
  let tags: string[];

  const fakeFetch = (async (url: string, init: { body: string }) => {
    const body = JSON.parse(init.body);
    calls.push({ url, body });
    if (body.stream) {
      const enc = new TextEncoder();
      const stream = new ReadableStream({
        start(c) {
          c.enqueue(enc.encode(SSE.slice(0, 40)));
          c.enqueue(enc.encode(SSE.slice(40)));
          c.close();
        },
      });
      return new Response(stream, { status: 200 });
    }
    return new Response(
      JSON.stringify({
        id: 'x',
        object: 'chat.completion',
        choices: [{ message: { role: 'assistant', content: 'hello' } }],
      }),
      { status: 200 }
    );
  }) as unknown as typeof fetch;

  async function build() {
    app = Fastify();
    await app.register(openAiCompatRoutes, {
      repoRoot: root,
      dataDir: path.join(root, 'data'),
      fetchImpl: fakeFetch,
      listOllamaTags: async () => tags,
    });
    await app.ready();
  }

  beforeEach(async () => {
    delete process.env.ULTRA_AI_API_KEY;
    calls = [];
    tags = ['llama3.2:1b'];
    root = fs.mkdtempSync(path.join(os.tmpdir(), 'ua-oai-'));
    fs.mkdirSync(path.join(root, 'brain-stack/models'), { recursive: true });
    fs.writeFileSync(path.join(root, 'brain-stack/models/model-zoo.yaml'), ZOO);
  });

  afterEach(async () => {
    delete process.env.ULTRA_AI_API_KEY;
    await app.close();
    fs.rmSync(root, { recursive: true, force: true });
  });

  const chat = (payload: unknown, headers: Record<string, string> = {}) =>
    app.inject({
      method: 'POST',
      url: '/v1/chat/completions',
      payload: payload as object,
      headers,
    });
  const msgs = [{ role: 'user', content: 'hi' }];

  it('lists auto, families and available entries', async () => {
    await build();
    const res = await app.inject({ method: 'GET', url: '/v1/models' });
    expect(res.statusCode).toBe(200);
    const b = res.json();
    expect(b.object).toBe('list');
    const ids = b.data.map((m: { id: string }) => m.id);
    expect(ids).toEqual(
      expect.arrayContaining([
        'ultra-ai/auto',
        'ultra-ai/llm',
        'ultra-ai/vlm',
        'llama3.2-1b',
      ])
    );
    expect(ids).not.toContain('gpt-cloud');
    expect(b.data[0]).toMatchObject({
      object: 'model',
      owned_by: 'ultra-ai',
    });
  });

  it('completes non-stream through ollama with the tag and route header', async () => {
    await build();
    const res = await chat({
      model: 'ultra-ai/auto',
      messages: msgs,
      max_tokens: 99999,
      temperature: 0.2,
    });
    expect(res.statusCode).toBe(200);
    expect(res.headers['x-ultra-ai-route']).toBe('llm/llama3.2-1b/priority');
    expect(res.json().ultra_ai.route).toBe('llm/llama3.2-1b/priority');
    expect(res.json().choices[0].message.content).toBe('hello');
    expect(calls[0].url).toMatch(/\/v1\/chat\/completions$/);
    expect(calls[0].body).toMatchObject({
      model: 'llama3.2:1b',
      stream: false,
      max_tokens: 4096,
      temperature: 0.2,
    });
  });

  it('routes an explicit model id', async () => {
    await build();
    const res = await chat({ model: 'llama3.2-1b', messages: msgs });
    expect(res.statusCode).toBe(200);
    expect(res.headers['x-ultra-ai-route']).toBe('llm/llama3.2-1b/explicit');
  });

  it('passes the SSE stream through', async () => {
    await build();
    const res = await chat({
      model: 'ultra-ai/llm',
      messages: msgs,
      stream: true,
    });
    expect(res.statusCode).toBe(200);
    expect(res.headers['content-type']).toContain('text/event-stream');
    expect(res.headers['x-ultra-ai-route']).toContain('llama3.2-1b');
    expect(res.body).toBe(SSE);
    expect(res.body).toContain('data: [DONE]');
  });

  it('returns 503 when no model is eligible', async () => {
    tags = [];
    await build();
    const res = await chat({ model: 'ultra-ai/auto', messages: msgs });
    expect(res.statusCode).toBe(503);
    expect(res.json().error).toMatchObject({
      type: 'no_eligible_model',
      code: 'no_eligible_model',
    });
  });

  it('returns 503 naming the env var for a cloud entry', async () => {
    await build();
    const res = await chat({ model: 'gpt-cloud', messages: msgs });
    expect(res.statusCode).toBe(503);
    expect(res.json().error.message).toContain('ULTRA_TEST_NO_KEY');
  });

  it('returns 404 for an unknown model', async () => {
    await build();
    const res = await chat({ model: 'nope', messages: msgs });
    expect(res.statusCode).toBe(404);
    expect(res.json().error.code).toBe('model_not_found');
    const fam = await chat({ model: 'ultra-ai/zzz', messages: msgs });
    expect(fam.statusCode).toBe(404);
  });

  it('validates the body', async () => {
    await build();
    for (const bad of [
      { model: 'ultra-ai/auto' },
      { model: 'ultra-ai/auto', messages: [] },
      { model: 'ultra-ai/auto', messages: [{ role: 'bot', content: 'x' }] },
      { model: 'ultra-ai/auto', messages: [{ role: 'user', content: 5 }] },
      { model: 'x'.repeat(121), messages: msgs },
      { model: 5, messages: msgs },
    ]) {
      const res = await chat(bad);
      expect(res.statusCode).toBe(400);
      expect(res.json().error.type).toBe('invalid_request_error');
    }
    expect(calls).toHaveLength(0);
  });

  it('enforces the API key only when ULTRA_AI_API_KEY is set', async () => {
    await build();
    expect(
      (await app.inject({ method: 'GET', url: '/v1/models' })).statusCode
    ).toBe(200);
    process.env.ULTRA_AI_API_KEY = 'secret';
    expect(
      (await app.inject({ method: 'GET', url: '/v1/models' })).statusCode
    ).toBe(401);
    const bad = await chat(
      { model: 'ultra-ai/auto', messages: msgs },
      { authorization: 'Bearer wrong' }
    );
    expect(bad.statusCode).toBe(401);
    const ok = await chat(
      { model: 'ultra-ai/auto', messages: msgs },
      { authorization: 'Bearer secret' }
    );
    expect(ok.statusCode).toBe(200);
  });
});
