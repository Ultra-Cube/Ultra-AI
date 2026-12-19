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

import { AICore } from '@ultra-ai/ai-core';
import type { FastifyInstance } from 'fastify';

import { createModelGateway } from './services/ai/model-gateway';
import { AuthService } from './services/auth/auth-service';
import { InMemoryUserService } from './services/auth/in-memory-user-service';
import { WorkspaceProfileStore } from './services/profile/workspace-profile-store';
import { RateLimiter } from './services/security/security-hardening';
import { WorkspaceRecommender } from './services/workspace-recommender';

import { buildApp, AppContext } from './index';

async function makeApp(maxRequests: number): Promise<FastifyInstance> {
  const context: AppContext = {
    prisma: null as never,
    authService: new AuthService(new InMemoryUserService() as never),
    aiCore: new AICore({
      models: ['gpt-5-mini'],
      defaultModel: 'gpt-5-mini',
      language: 'en',
    }),
    profileStore: new WorkspaceProfileStore(),
    recommender: new WorkspaceRecommender(),
    modelGateway: createModelGateway(),
    rateLimiter: new RateLimiter({
      windowMs: 60_000,
      maxRequests,
      keyPrefix: 'test',
    }),
  } as AppContext;
  return buildApp(context);
}

describe('rate limiting (preHandler hook)', () => {
  const saved = process.env.RATE_LIMIT_EXEMPT_LOCAL;
  afterEach(() => {
    if (saved === undefined) delete process.env.RATE_LIMIT_EXEMPT_LOCAL;
    else process.env.RATE_LIMIT_EXEMPT_LOCAL = saved;
  });

  it('stops the request with 429 and a retry-after header once the budget is used', async () => {
    process.env.RATE_LIMIT_EXEMPT_LOCAL = 'false';
    const app = await makeApp(2);
    const codes: number[] = [];
    for (let i = 0; i < 3; i++) {
      codes.push(
        (await app.inject({ method: 'GET', url: '/ai/models' })).statusCode
      );
    }
    const blocked = await app.inject({ method: 'GET', url: '/ai/models' });
    expect(codes).toEqual([200, 200, 429]);
    expect(blocked.statusCode).toBe(429);
    expect(blocked.headers['retry-after']).toBe('60');
    // The handler must not run: the body is the error, not the model list.
    expect(blocked.json()).toEqual({
      error: 'Too many requests, please try again later',
    });
    await app.close();
  });

  it('never limits the health endpoint', async () => {
    process.env.RATE_LIMIT_EXEMPT_LOCAL = 'false';
    const app = await makeApp(1);
    for (let i = 0; i < 3; i++) {
      expect(
        (await app.inject({ method: 'GET', url: '/health' })).statusCode
      ).toBe(200);
    }
    await app.close();
  });

  it('exempts local callers when RATE_LIMIT_EXEMPT_LOCAL=true', async () => {
    process.env.RATE_LIMIT_EXEMPT_LOCAL = 'true';
    const app = await makeApp(1);
    for (let i = 0; i < 4; i++) {
      expect(
        (await app.inject({ method: 'GET', url: '/ai/models' })).statusCode
      ).toBe(200);
    }
    await app.close();
  });

  it('still limits non-local addresses when local callers are exempt', async () => {
    process.env.RATE_LIMIT_EXEMPT_LOCAL = 'true';
    const app = await makeApp(1);
    const first = await app.inject({
      method: 'GET',
      url: '/ai/models',
      remoteAddress: '203.0.113.7',
    });
    const second = await app.inject({
      method: 'GET',
      url: '/ai/models',
      remoteAddress: '203.0.113.7',
    });
    expect(first.statusCode).toBe(200);
    expect(second.statusCode).toBe(429);
    await app.close();
  });
});
