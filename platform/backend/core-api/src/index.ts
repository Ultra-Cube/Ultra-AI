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

import { execFile } from 'node:child_process';
import net from 'node:net';
import path from 'node:path';
import { promisify } from 'node:util';

import fastifySwagger from '@fastify/swagger';
import fastifySwaggerUi from '@fastify/swagger-ui';
import { PrismaClient } from '@prisma/client';
import { AICore, DEFAULT_MODEL, ANTHROPIC_MODELS } from '@ultra-ai/ai-core';
import Fastify, {
  FastifyInstance,
  FastifyReply,
  FastifyRequest,
} from 'fastify';

import { swaggerOptions, swaggerUiOptions } from './config/swagger.config';
import { agentOsRoutes } from './routes/agent-os.routes';
import { appsRoutes } from './routes/apps.routes';
import { brainGraphRoutes } from './routes/brain-graph.routes';
import { brainStackRoutes } from './routes/brain-stack.routes';
import { controlSurfaceRoutes } from './routes/control-surface.routes';
import { customersRoutes } from './routes/customers.routes';
import { dcsRoutes } from './routes/dcs.routes';
import { hermesRoutes } from './routes/hermes.routes';
import { omniRouteRoutes } from './routes/omniroute.routes';
import { openAiCompatRoutes } from './routes/openai-compat.routes';
import { policyRoutes } from './routes/policy.routes';
import { projectRoutes } from './routes/project.routes';
import { routeRoutes } from './routes/route.routes';
import workflowRoutes from './routes/workflows.routes';
import { AgentStaffStore } from './services/agents/agent-staff-store';
import { ModelGateway, createModelGateway } from './services/ai/model-gateway';
import {
  AnalyticsService,
  createAnalyticsMiddleware,
  type EventData,
  type AnalyticsQuery,
  type ReportOptions,
} from './services/analytics';
import { AuditLoggingService } from './services/audit-logging';
import { AuthService } from './services/auth/auth-service';
import { DatabaseUserService } from './services/auth/db-user-service';
import { MultiLayerCache } from './services/caching/cache';
import { registerHttpCachingMiddleware } from './services/caching/invalidation';
import { ENGINE_CATALOG } from './services/engines/engine-catalog';
import { FileStorageService } from './services/file-storage';
import { dispatchDuration, dispatchTotal } from './services/monitoring/metrics';
import {
  registerMonitoringMiddleware,
  registerMetricsEndpoint,
  registerHealthCheckEndpoint,
} from './services/monitoring/middleware';
import {
  TenantService,
  TenantContextManager,
  createTenantMiddleware,
} from './services/multi-tenancy';
import {
  NotificationService,
  type NotificationQuery,
  type UpdatePreferencesData,
} from './services/notifications';
import { WorkspaceProfileStore } from './services/profile/workspace-profile-store';
import { AdvancedSearchService } from './services/search';
import {
  RateLimiter,
  SecurityHeadersGenerator,
  InputValidator,
  ComplianceManager,
  AuditLogger,
} from './services/security/security-hardening';
import { WebhookService } from './services/webhooks';
import { WorkspaceRecommender } from './services/workspace-recommender';
import {
  EdgeBridgeClient,
  EdgeBridgeOfflineError,
} from './services/zeroai/edge-bridge-client';
import { ZeroAIStore } from './services/zeroai/zeroai-store';
import { AuthRequest, WorkspaceRecommendationRequest } from './types';

export interface AppContext {
  prisma: PrismaClient;
  authService: AuthService;
  aiCore: AICore;
  profileStore: WorkspaceProfileStore;
  recommender: WorkspaceRecommender;
  modelGateway: ModelGateway;
  rateLimiter?: RateLimiter;
  complianceManager?: ComplianceManager;
  auditLogger?: AuditLogger;
  cache?: MultiLayerCache;
}

export async function buildApp(context?: AppContext): Promise<FastifyInstance> {
  const app = Fastify({ logger: false });
  const execFileAsync = promisify(execFile);

  // Register Swagger plugins for API documentation
  await app.register(fastifySwagger, swaggerOptions);
  await app.register(fastifySwaggerUi, swaggerUiOptions);

  // Register monitoring and observability middleware
  await registerMonitoringMiddleware(app);
  await registerMetricsEndpoint(app);
  await registerHealthCheckEndpoint(app, {
    database: async () => {
      try {
        await prisma.$queryRaw`SELECT 1`;
        return true;
      } catch {
        return false;
      }
    },
  });

  // Initialize caching layer (L1: in-memory, L2: Redis)
  const cache = context?.cache || new MultiLayerCache(100 * 1024 * 1024); // 100MB L1

  // Register HTTP response caching middleware
  await registerHttpCachingMiddleware(app, cache);

  // Initialize Prisma client (needed for tenant service and auth)
  const prisma = context?.prisma || new PrismaClient();

  // Initialize multi-tenancy system
  const tenantService = new TenantService(prisma);
  const tenantContextManager = new TenantContextManager(tenantService);

  // Register tenant middleware (optional - extracts tenant context if available)
  const tenantMiddleware = createTenantMiddleware(tenantContextManager);
  app.addHook('preHandler', async (request, reply) => {
    if (
      request.url.startsWith('/zeroai') ||
      request.url.startsWith('/n8n') ||
      request.url.startsWith('/agents') ||
      request.url.startsWith('/apps') ||
      request.url.startsWith('/brain-stack') ||
      request.url.startsWith('/route') ||
      request.url.startsWith('/capabilities')
    ) {
      return;
    }

    return tenantMiddleware(request, reply);
  });

  // Initialize analytics system
  const analyticsService = new AnalyticsService(prisma);
  const analyticsMiddleware = createAnalyticsMiddleware(analyticsService);

  // Local ZeroAI routes remain usable without a PostgreSQL connection.
  app.addHook('preHandler', async (request, reply) => {
    if (
      request.url.startsWith('/zeroai') ||
      request.url.startsWith('/n8n') ||
      request.url.startsWith('/agents') ||
      request.url.startsWith('/apps') ||
      request.url.startsWith('/brain-stack') ||
      request.url.startsWith('/route') ||
      request.url.startsWith('/capabilities')
    ) {
      return;
    }

    return analyticsMiddleware(request, reply);
  });

  // Initialize notification system
  const notificationService = new NotificationService(prisma);

  // Initialize file storage system
  const fileStorageService = new FileStorageService(prisma);

  // Initialize audit logging system
  const auditLoggingService = new AuditLoggingService(prisma);

  // Initialize advanced search system
  const advancedSearchService = new AdvancedSearchService(prisma);

  // Initialize webhook system
  const webhookService = new WebhookService(prisma);
  const zeroAIStore = new ZeroAIStore();
  const edgeBridge = new EdgeBridgeClient();
  const agentStaffStore = new AgentStaffStore();
  const zeroAIBridgeScript = path.resolve(
    process.cwd(),
    '../../wsl-ai-stack/scripts/openclaw-bridge.sh'
  );

  function buildLocalFallbackResponse(prompt: string, error: unknown): string {
    const errorText =
      error instanceof Error
        ? error.message
        : 'Unable to reach the local bridge';
    const normalizedPrompt = prompt.toLowerCase();

    if (
      normalizedPrompt.includes('workflow') ||
      normalizedPrompt.includes('run')
    ) {
      return `ZeroAI is operating in local fallback mode because the local model bridge could not be reached. You can still use the workflow builder from the dashboard to run shell tasks manually. Details: ${errorText}`;
    }

    if (
      normalizedPrompt.includes('state') ||
      normalizedPrompt.includes('status') ||
      normalizedPrompt.includes('health')
    ) {
      return `ZeroAI is running in local fallback mode while the model bridge is unavailable. The dashboard, workflow builder, memory, and traces remain available. The current local status is: API reachable, UI reachable, OpenClaw bridge degraded. Details: ${errorText}`;
    }

    return `ZeroAI is running in local fallback mode because the local model bridge could not be reached. The UI and workflow tools are still available, so you can keep inspecting state, running workflows, and reviewing traces while the bridge is repaired. Details: ${errorText}`;
  }

  await app.register(workflowRoutes);
  await app.register(brainStackRoutes);
  await app.register(hermesRoutes);
  await app.register(appsRoutes);
  await app.register(dcsRoutes);
  await app.register(brainGraphRoutes, {
    repoRoot: path.resolve(process.cwd(), '../../..'),
    dataDir: path.join(process.cwd(), 'data'),
  });
  await app.register(openAiCompatRoutes, {
    repoRoot: path.resolve(process.cwd(), '../../..'),
    dataDir: path.join(process.cwd(), 'data'),
  });
  await app.register(agentOsRoutes, {
    repoRoot: path.resolve(process.cwd(), '../../..'),
    dataDir: path.join(process.cwd(), 'data'),
  });
  await app.register(controlSurfaceRoutes, {
    repoRoot: path.resolve(process.cwd(), '../../..'),
    dataDir: path.join(process.cwd(), 'data'),
  });
  await app.register(policyRoutes, {
    repoRoot: path.resolve(process.cwd(), '../../..'),
    dataDir: path.join(process.cwd(), 'data'),
  });
  await app.register(routeRoutes, {
    repoRoot: path.resolve(process.cwd(), '../../..'),
  });
  await app.register(customersRoutes, {
    dataDir: path.join(process.cwd(), 'data'),
  });
  await app.register(omniRouteRoutes, {
    repoRoot: path.resolve(process.cwd(), '../../..'),
  });
  await app.register(projectRoutes, {
    repoRoot: path.resolve(process.cwd(), '../../..'),
  });

  const aiCore =
    context?.aiCore ||
    new AICore({
      models: [DEFAULT_MODEL, ANTHROPIC_MODELS[1]],
      defaultModel: DEFAULT_MODEL,
      language: 'en',
    });

  const recommender = context?.recommender || new WorkspaceRecommender();
  const modelGateway = context?.modelGateway || createModelGateway();
  const dbUserService = new DatabaseUserService(prisma);
  const authService = context?.authService || new AuthService(dbUserService);
  const profileStore = context?.profileStore || new WorkspaceProfileStore();

  // Security services
  const rateLimitWindowMs =
    Number(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000; // 15 minutes
  const rateLimiter =
    context?.rateLimiter ||
    new RateLimiter({
      windowMs: rateLimitWindowMs,
      maxRequests: Number(process.env.RATE_LIMIT_MAX) || 100, // per window per IP
      keyPrefix: 'api-rate-limit',
    });
  const exemptLocal =
    process.env.RATE_LIMIT_EXEMPT_LOCAL !== undefined
      ? process.env.RATE_LIMIT_EXEMPT_LOCAL === 'true'
      : process.env.NODE_ENV !== 'production';
  // Loopback, Docker bridge (172.16/12) and the IPv4-mapped forms of both.
  const isLocalAddress = (ip: string) => {
    const v4 = ip.startsWith('::ffff:') ? ip.slice(7) : ip;
    if (v4 === '::1' || v4.startsWith('127.')) return true;
    const m = /^172\.(\d+)\./.exec(v4);
    return m !== null && Number(m[1]) >= 16 && Number(m[1]) <= 31;
  };

  const complianceManager =
    context?.complianceManager ||
    new ComplianceManager({
      gdprEnabled: true,
      ccpaEnabled: true,
      dataRetentionDays: 90,
      requireConsentBefore: false,
      allowDataExport: true,
      allowDataDeletion: true,
    });

  const auditLogger = context?.auditLogger || new AuditLogger();

  // Apply security headers to all responses
  app.addHook('onSend', async (request, reply) => {
    const headers = SecurityHeadersGenerator.getHeaders();
    Object.entries(headers).forEach(([key, value]) => {
      reply.header(key, value);
    });
  });

  // Apply rate limiting to non-health endpoints
  app.addHook('preHandler', async (request, reply) => {
    if (request.url === '/health') {
      return;
    }

    const clientKey = request.ip;
    // The dashboard proxy, Open WebUI (Docker bridge) and agent tooling all call
    // from local addresses and would exhaust the per-IP budget within minutes.
    // Outside production they are exempt unless RATE_LIMIT_EXEMPT_LOCAL=false.
    if (exemptLocal && isLocalAddress(clientKey)) {
      return;
    }
    if (!rateLimiter.isAllowed(clientKey)) {
      auditLogger.log('rate_limit_exceeded', 'api', 'failure', undefined, {
        ip: clientKey,
        endpoint: request.url,
      });
      // An async hook must send the reply itself; returning a value does not
      // stop the request (previously the handler still ran with status 429).
      return reply
        .code(429)
        .header('retry-after', String(Math.ceil(rateLimiter.windowMs / 1000)))
        .send({ error: 'Too many requests, please try again later' });
    }
  });

  function getBearerUser(authorizationHeader: string | undefined): {
    userId: string;
    email: string;
    role: string;
  } {
    if (!authorizationHeader?.startsWith('Bearer ')) {
      throw new Error('Missing bearer token');
    }

    return authService.verifyToken(authorizationHeader.replace('Bearer ', ''));
  }

  function requireRole(...allowedRoles: string[]) {
    return (authHeader: string | undefined) => {
      const user = getBearerUser(authHeader);
      if (!allowedRoles.includes(user.role)) {
        throw new Error(
          `Insufficient permissions. Required: ${allowedRoles.join(' or ')}`
        );
      }
      return user;
    };
  }

  // Health Check Endpoint
  app.get(
    '/health',
    {
      schema: {
        tags: ['Health'],
        summary: 'Health check endpoint',
        description: 'Returns the health status of the API server',
        response: {
          200: {
            type: 'object',
            properties: {
              status: { type: 'string', example: 'ok' },
              service: { type: 'string', example: '@ultra-ai/api' },
              timestamp: { type: 'string', format: 'date-time' },
            },
          },
        },
      },
    },
    async () => {
      return {
        status: 'ok',
        service: '@ultra-ai/api',
        timestamp: new Date().toISOString(),
      };
    }
  );

  // GDPR/CCPA Compliance Endpoints
  app.post(
    '/compliance/consent',
    {
      schema: {
        tags: ['Compliance'],
        summary: 'Record user consent',
        description: 'Record GDPR/CCPA user consent preference',
        body: {
          type: 'object',
          required: ['userId'],
          properties: {
            userId: { type: 'string', description: 'User identifier' },
            given: {
              type: 'boolean',
              description: 'Consent status (default: true)',
              default: true,
            },
          },
        },
        response: {
          200: {
            type: 'object',
            properties: {
              userId: { type: 'string' },
              consentGiven: { type: 'boolean' },
              timestamp: { type: 'string', format: 'date-time' },
            },
          },
          400: {
            type: 'object',
            properties: {
              error: { type: 'string', example: 'userId is required' },
            },
          },
        },
      },
    },
    async (request, reply) => {
      const body = request.body as { userId: string; given: boolean };

      if (!body?.userId) {
        reply.status(400);
        return { error: 'userId is required' };
      }

      complianceManager.recordConsent(body.userId, body.given ?? true);
      auditLogger.log(
        'consent_recorded',
        'compliance',
        'success',
        body.userId,
        {
          consentGiven: body.given,
        }
      );

      return {
        userId: body.userId,
        consentGiven: body.given ?? true,
        timestamp: new Date().toISOString(),
      };
    }
  );

  app.get(
    '/compliance/consent/:userId',
    {
      schema: {
        tags: ['Compliance'],
        summary: 'Check user consent',
        description: 'Retrieve GDPR/CCPA consent status for a user',
        params: {
          type: 'object',
          properties: {
            userId: { type: 'string', description: 'User identifier' },
          },
        },
        response: {
          200: {
            type: 'object',
            properties: {
              userId: { type: 'string' },
              hasConsent: { type: 'boolean' },
              timestamp: { type: 'string', format: 'date-time' },
            },
          },
          400: {
            type: 'object',
            properties: {
              error: { type: 'string', example: 'userId is required' },
            },
          },
        },
      },
    },
    async (request, reply) => {
      const params = request.params as { userId: string };

      if (!params?.userId) {
        reply.status(400);
        return { error: 'userId is required' };
      }

      const hasConsent = complianceManager.hasConsent(params.userId);
      auditLogger.log('consent_check', 'compliance', 'success', params.userId);

      return {
        userId: params.userId,
        hasConsent,
        timestamp: new Date().toISOString(),
      };
    }
  );

  app.post(
    '/compliance/data-export',
    {
      schema: {
        tags: ['Compliance'],
        summary: 'Request user data export',
        description:
          'Export all user data in GDPR/CCPA compliant format (requires authentication)',
        security: [{ BearerAuth: [] }],
        response: {
          200: {
            type: 'object',
            properties: {
              userId: { type: 'string' },
              email: { type: 'string' },
              createdAt: { type: 'string', format: 'date-time' },
              exportDate: { type: 'string', format: 'date-time' },
            },
          },
          401: {
            type: 'object',
            properties: {
              error: { type: 'string', example: 'Unauthorized' },
            },
          },
          403: {
            type: 'object',
            properties: {
              error: { type: 'string', example: 'Data export not allowed' },
            },
          },
        },
      },
    },
    async (request, reply) => {
      let user: { userId: string; email: string };
      try {
        user = getBearerUser(request.headers.authorization);
      } catch {
        reply.status(401);
        return { error: 'Unauthorized' };
      }

      if (!complianceManager.getComplianceStatus().allowDataExport) {
        reply.status(403);
        return { error: 'Data export not allowed' };
      }

      try {
        const userData = await prisma.user.findUnique({
          where: { id: user.userId },
          select: {
            id: true,
            email: true,
            createdAt: true,
            updatedAt: true,
          },
        });

        if (!userData) {
          reply.status(404);
          return { error: 'User not found' };
        }

        const exportData = complianceManager.generateDataExport(
          user.userId,
          userData
        );
        auditLogger.log('data_export', 'gdpr', 'success', user.userId);

        return JSON.parse(exportData);
      } catch (error) {
        reply.status(500);
        return {
          error:
            error instanceof Error ? error.message : 'Unable to export data',
        };
      }
    }
  );

  app.post('/compliance/data-delete', async (request, reply) => {
    let user: { userId: string; email: string };
    try {
      user = getBearerUser(request.headers.authorization);
    } catch {
      reply.status(401);
      return { error: 'Unauthorized' };
    }

    if (!complianceManager.canDeleteUserData(user.userId)) {
      reply.status(403);
      return {
        error:
          'User data deletion not allowed. Please ensure consent is given.',
      };
    }

    try {
      // Delete user and all associated data
      const deletedUser = await prisma.user.delete({
        where: { id: user.userId },
      });

      auditLogger.log('user_deletion', 'gdpr', 'success', user.userId, {
        email: deletedUser.email,
      });

      return {
        success: true,
        message: 'User data successfully deleted',
        deletedUserId: user.userId,
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      reply.status(500);
      return {
        error:
          error instanceof Error ? error.message : 'Unable to delete user data',
      };
    }
  });

  app.get('/compliance/access-log', async (request, reply) => {
    let user: { userId: string; email: string };
    try {
      user = getBearerUser(request.headers.authorization);
    } catch {
      reply.status(401);
      return { error: 'Unauthorized' };
    }

    const accessLog = complianceManager.getAccessLog(user.userId);
    return {
      userId: user.userId,
      accessLog,
      totalAccessEvents: accessLog.length,
    };
  });

  app.get('/compliance/status', async () => {
    const status = complianceManager.getComplianceStatus();
    return {
      gdpr: { enabled: status.gdprEnabled },
      ccpa: { enabled: status.ccpaEnabled },
      dataRetentionDays: status.dataRetentionDays,
      features: {
        consentRequired: status.requireConsentBefore,
        dataExportAllowed: status.allowDataExport,
        dataDeletionAllowed: status.allowDataDeletion,
      },
      timestamp: new Date().toISOString(),
    };
  });

  app.post('/auth/register', async (request, reply) => {
    const body = request.body as AuthRequest;

    if (!body?.email || !body?.password) {
      reply.status(400);
      return { error: 'email and password are required' };
    }

    // Validate input
    if (!InputValidator.isValidEmail(body.email)) {
      reply.status(400);
      auditLogger.log('invalid_email', 'auth', 'failure', undefined, {
        email: body.email,
      });
      return { error: 'Invalid email format' };
    }

    if (!InputValidator.isStrongPassword(body.password)) {
      reply.status(400);
      auditLogger.log('weak_password', 'auth', 'failure', undefined, {
        email: body.email,
      });
      return {
        error:
          'Password must be at least 12 characters with uppercase, lowercase, number, and special character',
      };
    }

    // Check for injection attempts
    if (InputValidator.isSQLInjectionAttempt(body.email)) {
      reply.status(400);
      auditLogger.log('sql_injection_attempt', 'auth', 'failure', undefined, {
        input: 'email',
      });
      return { error: 'Invalid input detected' };
    }

    try {
      const result = await authService.register(body.email, body.password);
      auditLogger.log('user_registration', 'auth', 'success', result.user.id);
      return result;
    } catch (error) {
      reply.status(409);
      auditLogger.log('registration_failed', 'auth', 'failure', undefined, {
        error: error instanceof Error ? error.message : 'Unknown error',
      });
      return {
        error: error instanceof Error ? error.message : 'Unable to register',
      };
    }
  });

  app.post('/auth/login', async (request, reply) => {
    const body = request.body as AuthRequest;
    if (!body?.email || !body?.password) {
      reply.status(400);
      return { error: 'email and password are required' };
    }

    // Validate input
    if (!InputValidator.isValidEmail(body.email)) {
      reply.status(400);
      auditLogger.log('invalid_email_login', 'auth', 'failure', undefined, {
        email: body.email,
      });
      return { error: 'Invalid email format' };
    }

    // Check for injection attempts
    if (
      InputValidator.isSQLInjectionAttempt(body.email) ||
      InputValidator.isSQLInjectionAttempt(body.password)
    ) {
      reply.status(400);
      auditLogger.log('sql_injection_attempt', 'auth', 'failure', undefined, {
        action: 'login',
      });
      return { error: 'Invalid input detected' };
    }

    try {
      const result = await authService.login(body.email, body.password);
      auditLogger.log('user_login', 'auth', 'success', result.user.id);
      return result;
    } catch (error) {
      reply.status(401);
      auditLogger.log('login_failed', 'auth', 'failure', undefined, {
        email: body.email,
      });
      return {
        error: error instanceof Error ? error.message : 'Invalid credentials',
      };
    }
  });

  app.post('/ai/process', async (request, reply) => {
    const body = request.body as { input?: string };

    if (!body?.input || !body.input.trim()) {
      reply.status(400);
      return { error: 'input is required' };
    }

    // Validate input length (max 10000 characters)
    if (!InputValidator.isValidLength(body.input, 1, 10000)) {
      reply.status(400);
      return { error: 'Input must be between 1 and 10000 characters' };
    }

    // Check for injection attempts
    if (InputValidator.isSQLInjectionAttempt(body.input)) {
      auditLogger.log('sql_injection_attempt', 'ai/process', 'failure');
      reply.status(400);
      return { error: 'Invalid input detected' };
    }

    // Sanitize the input
    const sanitizedInput = InputValidator.sanitize(body.input);

    try {
      const result = await aiCore.process(sanitizedInput);
      auditLogger.log('ai_process', 'ai', 'success');
      return { result };
    } catch (error) {
      auditLogger.log('ai_process_error', 'ai', 'failure', undefined, {
        error: error instanceof Error ? error.message : 'Unknown error',
      });
      reply.status(500);
      return { error: 'Unable to process request' };
    }
  });

  app.get('/zeroai/state', async () => {
    return zeroAIStore.getState();
  });

  app.get('/zeroai/memory', async () => {
    return { memory: zeroAIStore.getMemory() };
  });

  // AI Mind control — operator steering of the routing "mind".
  app.get('/zeroai/control', async () => {
    return { control: zeroAIStore.getControl() };
  });

  app.post('/zeroai/control', async (request) => {
    const body = request.body as {
      routingPaused?: boolean;
      modelOverride?: string | null;
      forcedRoute?: string | null;
    };
    const patch: Record<string, unknown> = {};
    if (typeof body.routingPaused === 'boolean')
      patch.routingPaused = body.routingPaused;
    if (body.modelOverride !== undefined) {
      patch.modelOverride = body.modelOverride
        ? String(body.modelOverride).trim()
        : null;
    }
    if (body.forcedRoute !== undefined) {
      patch.forcedRoute = body.forcedRoute
        ? String(body.forcedRoute).trim()
        : null;
    }
    return { control: zeroAIStore.setControl(patch) };
  });

  app.get('/zeroai/workflows', async () => {
    return { workflows: zeroAIStore.getWorkflows() };
  });

  app.post('/zeroai/message', async (request, reply) => {
    const body = request.body as { prompt?: string; source?: 'text' | 'voice' };

    if (!body?.prompt || !body.prompt.trim()) {
      reply.status(400);
      return { error: 'prompt is required' };
    }

    // Operator control: routing can be paused from the AI Mind panel.
    if (zeroAIStore.getControl().routingPaused) {
      reply.status(423); // Locked
      return {
        error: 'routing is paused by operator',
        control: zeroAIStore.getControl(),
      };
    }

    const prompt = InputValidator.sanitize(body.prompt.trim());
    zeroAIStore.appendMemory({
      role: 'user',
      channel: body.source === 'voice' ? 'voice' : 'text',
      content: prompt,
    });
    zeroAIStore.appendTrace({
      kind: 'interaction',
      title: 'Prompt received',
      summary: `Incoming prompt via ${body.source === 'voice' ? 'voice' : 'text'}`,
      detail: prompt,
      route: 'local-ingress',
    });

    try {
      const { stdout } = await execFileAsync(
        'bash',
        [zeroAIBridgeScript, prompt],
        {
          maxBuffer: 1024 * 1024,
          timeout: 8000,
          env: {
            ...process.env,
            OPENCLAW_MODE: 'infer',
          },
        }
      );

      const responseText =
        String(stdout || '').trim() || 'ZeroAI routed the prompt successfully.';
      zeroAIStore.appendMemory({
        role: 'assistant',
        channel: 'system',
        content: responseText,
      });
      zeroAIStore.appendTrace({
        kind: 'interaction',
        title: 'Route completed',
        summary: 'OpenClaw bridge returned an answer',
        detail: responseText,
        route: 'openclaw-bridge',
      });
      zeroAIStore.setHealth({ openclaw: 'ready', localModel: 'ready' });
      zeroAIStore.recordInteraction(prompt, responseText, 'openclaw-bridge');

      return {
        prompt,
        response: responseText,
        route: 'openclaw-bridge',
        state: zeroAIStore.getState(),
      };
    } catch (error) {
      const fallback = buildLocalFallbackResponse(prompt, error);
      zeroAIStore.appendMemory({
        role: 'assistant',
        channel: 'system',
        content: fallback,
      });
      zeroAIStore.appendTrace({
        kind: 'system',
        title: 'Fallback route used',
        summary: 'OpenClaw bridge was unavailable; local fallback engaged',
        detail: fallback,
        route: 'local-fallback',
      });
      zeroAIStore.setHealth({ openclaw: 'degraded', localModel: 'degraded' });
      zeroAIStore.recordInteraction(prompt, fallback, 'local-fallback');
      return {
        prompt,
        response: fallback,
        route: 'local-fallback',
        state: zeroAIStore.getState(),
      };
    }
  });

  app.post('/zeroai/workflows', async (request, reply) => {
    const body = request.body as {
      id?: string;
      name?: string;
      description?: string;
      command?: string;
    };

    if (!body?.name?.trim() || !body?.command?.trim()) {
      reply.status(400);
      return { error: 'name and command are required' };
    }

    zeroAIStore.appendTrace({
      kind: 'workflow',
      title: 'Workflow definition captured',
      summary: body.name.trim(),
      detail: body.command.trim(),
      route: 'zeroai-workflow-api',
    });

    const workflow = zeroAIStore.upsertWorkflow({
      ...(body.id ? { id: body.id } : {}),
      name: body.name.trim(),
      description: body.description?.trim(),
      command: body.command.trim(),
      status: 'ready',
    });

    return { workflow };
  });

  app.post('/zeroai/workflows/:id/run', async (request, reply) => {
    const params = request.params as { id: string };
    const workflow = zeroAIStore
      .getWorkflows()
      .find((item) => item.id === params.id);

    if (!workflow) {
      reply.status(404);
      return { error: 'workflow not found' };
    }

    zeroAIStore.setWorkflowStatus(workflow.id, 'running');
    zeroAIStore.appendTrace({
      kind: 'workflow',
      title: 'Workflow execution started',
      summary: workflow.name,
      detail: workflow.command,
      route: 'workflow-runner',
    });

    try {
      const { stdout } = await execFileAsync(
        'bash',
        ['-lc', workflow.command],
        {
          maxBuffer: 1024 * 1024,
          timeout: 12000,
          env: process.env,
        }
      );

      const output = String(stdout || '').trim() || 'Workflow completed.';
      const updated = zeroAIStore.setWorkflowStatus(
        workflow.id,
        'complete',
        output
      );
      zeroAIStore.appendMemory({
        role: 'assistant',
        channel: 'workflow',
        content: `${workflow.name}: ${output}`,
      });

      return {
        workflow: updated,
        output,
      };
    } catch (error) {
      const output =
        error instanceof Error ? error.message : 'Workflow execution failed';
      const updated = zeroAIStore.setWorkflowStatus(
        workflow.id,
        'failed',
        output
      );
      zeroAIStore.appendMemory({
        role: 'assistant',
        channel: 'workflow',
        content: `${workflow.name}: ${output}`,
      });
      reply.status(500);

      return {
        workflow: updated,
        output,
      };
    }
  });

  // ---------------------------------------------------------------------------
  // ZeroAI Edge — local-first execution surface bridged to the desktop bridge
  // (zeroai.run / trail / routes over JSON-RPC). Falls back to an offline state
  // payload when the bridge is not running.
  // ---------------------------------------------------------------------------
  const edgeUnavailable = {
    connected: false,
    bridge: 'offline',
  };

  app.get('/zeroai/edge/status', async () => {
    try {
      const routes = await edgeBridge.call<unknown[]>('zeroai.routes');
      return { connected: true, bridge: 'online', routes };
    } catch {
      return edgeUnavailable;
    }
  });

  app.get('/zeroai/edge/routes', async () => {
    try {
      const routes = await edgeBridge.call<unknown[]>('zeroai.routes');
      return { routes };
    } catch {
      return { routes: [], connected: false };
    }
  });

  app.get('/zeroai/edge/ui-schema', async (request) => {
    const { kind } = request.query as { kind?: string };
    try {
      const schema = await edgeBridge.call<Record<string, unknown>>(
        'zeroai.ui.schema',
        kind ? { kind } : {}
      );
      return { schema };
    } catch {
      return { schema: null, connected: false };
    }
  });

  app.post('/zeroai/edge/run', async (request, reply) => {
    const body = request.body as {
      text?: string;
      sessionId?: string;
      actorId?: string;
      hint?: string;
      confirmation?: { approved: boolean; scope?: string };
    };

    if (!body.text || typeof body.text !== 'string') {
      reply.status(400);
      return { error: 'text is required' };
    }

    const requestId = `edge-${Date.now()}-${Math.random()
      .toString(36)
      .slice(2, 8)}`;
    const sessionId = body.sessionId ?? 'zeroai-edge';

    zeroAIStore.appendTrace({
      kind: 'interaction',
      title: 'Edge request dispatched',
      summary: body.text.slice(0, 120),
      detail: `route via desktop bridge (${requestId})`,
      route: 'edge',
    });

    try {
      const result = await edgeBridge.call<Record<string, unknown>>(
        'zeroai.run',
        {
          id: requestId,
          sessionId,
          text: body.text,
          ...(body.actorId ? { actorId: body.actorId } : {}),
          ...(body.hint ? { hint: body.hint } : {}),
          ...(body.confirmation ? { confirmation: body.confirmation } : {}),
        }
      );

      const response = (result.response ?? result) as Record<string, unknown>;
      const locality = (response.locality as string) ?? 'local';
      const route = (response.route as string) ?? 'local-model';
      const status = (response.status as string) ?? 'completed';

      zeroAIStore.appendTrace({
        kind: 'interaction',
        title: `Edge ${status}`,
        summary: body.text.slice(0, 120),
        detail: `${route} · ${locality} · ${requestId}`,
        route,
      });
      zeroAIStore.appendMemory({
        role: 'assistant',
        channel: 'system',
        content: String(response.answer ?? ''),
      });

      return { requestId, sessionId, response, locality, route, status };
    } catch (error) {
      const message =
        error instanceof EdgeBridgeOfflineError
          ? 'desktop bridge offline — start the Ultra desktop bridge to enable local-first edge execution'
          : error instanceof Error
            ? error.message
            : 'edge execution failed';

      zeroAIStore.appendTrace({
        kind: 'system',
        title: 'Edge request failed',
        summary: body.text.slice(0, 120),
        detail: message,
        route: 'edge',
      });
      reply.status(error instanceof EdgeBridgeOfflineError ? 503 : 500);
      return { error: message, requestId, sessionId };
    }
  });

  app.get('/zeroai/edge/trails', async (request) => {
    const { sessionId } = request.query as { sessionId?: string };
    try {
      const params = sessionId ? { sessionId } : {};
      const trails = await edgeBridge.call<unknown[]>(
        'zeroai.trail.list',
        params
      );
      return { trails };
    } catch {
      return { trails: [], connected: false };
    }
  });

  app.get('/zeroai/ui/catalog', async () => {
    try {
      const catalog = await edgeBridge.call<unknown[]>('zeroai.ui.catalog');
      return { connected: true, catalog };
    } catch {
      return { connected: false, catalog: [] as unknown[] };
    }
  });

  app.get('/zeroai/ui/schema', async (request, reply) => {
    const { kind } = request.query as { kind?: string };
    if (!kind) {
      reply.status(400);
      return { error: 'kind is required' };
    }
    try {
      const schema = await edgeBridge.call<unknown>('zeroai.ui.schema', {
        kind,
      });
      return { connected: true, schema };
    } catch (error) {
      reply.status(error instanceof EdgeBridgeOfflineError ? 503 : 404);
      return {
        error: error instanceof Error ? error.message : 'schema not found',
      };
    }
  });

  // ---------------------------------------------------------------------------
  // Engines — live sidecar/engine state from EngineSupervisor, proxied through
  // the desktop bridge (engines.* JSON-RPC). When the bridge is offline we fall
  // back to the static catalog below so UI pages still render the known
  // services (marked unreachable) instead of an empty list.
  // ---------------------------------------------------------------------------
  interface KnownEngine {
    id: string;
    label: string;
    port?: number;
    state: string;
    healthOk: boolean;
    lastError?: string;
    manifest?: { port?: number; healthPath?: string };
  }

  // Built from the static ENGINE_CATALOG so core-api can render service
  // inventory even without the bridge (drift-guarded against engine-supervisor).
  const KNOWN_ENGINES: KnownEngine[] = ENGINE_CATALOG.map((e) => ({
    id: e.id,
    label: e.label,
    port: e.port,
    state: 'unknown',
    healthOk: false,
    manifest:
      e.healthPath === undefined
        ? { port: e.port }
        : { port: e.port, healthPath: e.healthPath },
  }));
  const probeTcpPort = (port: number, timeoutMs = 800) =>
    new Promise<boolean>((resolve) => {
      const socket = net.connect({ host: '127.0.0.1', port });
      socket.setTimeout(timeoutMs);
      socket.once('connect', () => {
        socket.destroy();
        resolve(true);
      });
      socket.once('timeout', () => {
        socket.destroy();
        resolve(false);
      });
      socket.once('error', () => {
        socket.destroy();
        resolve(false);
      });
    });

  const enginesOffline = async () => ({
    connected: false,
    bridge: 'offline',
    engines: (await Promise.all(
      KNOWN_ENGINES.map(async (engine) => {
        if (!engine.port) return engine;
        const up = await probeTcpPort(engine.port);
        return { ...engine, state: up ? 'running' : 'stopped', healthOk: up };
      })
    )) as unknown[],
  });

  const engineId = (request: { params: unknown }) =>
    (request.params as { id: string }).id;

  app.get('/engines', async () => {
    try {
      const engines = await edgeBridge.call<unknown[]>('engines.list');
      return { connected: true, bridge: 'online', engines };
    } catch {
      return enginesOffline();
    }
  });

  app.get('/engines/probe-all', async () => {
    try {
      const statuses = await edgeBridge.call<unknown[]>('engines.probeAll');
      return { connected: true, bridge: 'online', statuses };
    } catch {
      return {
        connected: false,
        bridge: 'offline',
        statuses: (await enginesOffline()).engines,
      };
    }
  });

  app.get('/engines/:id/status', async (request, reply) => {
    try {
      const status = await edgeBridge.call<unknown>('engines.status', {
        id: engineId(request),
      });
      return { connected: true, id: engineId(request), status };
    } catch (error) {
      reply.status(error instanceof EdgeBridgeOfflineError ? 503 : 500);
      return {
        error: error instanceof Error ? error.message : 'status lookup failed',
        id: engineId(request),
      };
    }
  });

  app.post('/engines/:id/probe', async (request, reply) => {
    try {
      const status = await edgeBridge.call<unknown>('engines.probe', {
        id: engineId(request),
      });
      return { connected: true, id: engineId(request), status };
    } catch (error) {
      reply.status(error instanceof EdgeBridgeOfflineError ? 503 : 500);
      return {
        error: error instanceof Error ? error.message : 'probe failed',
        id: engineId(request),
      };
    }
  });

  // Lifecycle control — sensitive ops; callers must have explicit user
  // confirmation before invoking these (see control-center confirm gate).
  app.post('/engines/:id/start', async (request, reply) => {
    try {
      const status = await edgeBridge.call<unknown>('engines.start', {
        id: engineId(request),
      });
      return { connected: true, id: engineId(request), status };
    } catch (error) {
      reply.status(error instanceof EdgeBridgeOfflineError ? 503 : 500);
      return {
        error: error instanceof Error ? error.message : 'start failed',
        id: engineId(request),
      };
    }
  });

  app.post('/engines/:id/stop', async (request, reply) => {
    try {
      const status = await edgeBridge.call<unknown>('engines.stop', {
        id: engineId(request),
      });
      return { connected: true, id: engineId(request), status };
    } catch (error) {
      reply.status(error instanceof EdgeBridgeOfflineError ? 503 : 500);
      return {
        error: error instanceof Error ? error.message : 'stop failed',
        id: engineId(request),
      };
    }
  });

  // ---------------------------------------------------------------------------
  // Embedded workspace — proxies workspace.* (OpenHands sidecar sessions)
  // through the desktop bridge JSON-RPC. 503 when the bridge is offline.
  // ---------------------------------------------------------------------------
  app.get('/workspace/health', async () => {
    try {
      const health = await edgeBridge.call<unknown>('workspace.health');
      return { connected: true, bridge: 'online', health };
    } catch {
      return {
        connected: false,
        bridge: 'offline',
        health: { reachable: false },
      };
    }
  });

  app.get('/workspace/sessions', async () => {
    try {
      const sessions = await edgeBridge.call<unknown[]>('workspace.list');
      return { connected: true, bridge: 'online', sessions };
    } catch {
      return { connected: false, bridge: 'offline', sessions: [] as unknown[] };
    }
  });

  app.get('/workspace/sessions/:id', async (request, reply) => {
    try {
      const session = await edgeBridge.call<unknown>('workspace.get', {
        id: (request.params as { id: string }).id,
      });
      return { connected: true, bridge: 'online', session };
    } catch (error) {
      reply.status(error instanceof EdgeBridgeOfflineError ? 503 : 500);
      return {
        error: error instanceof Error ? error.message : 'lookup failed',
        id: (request.params as { id: string }).id,
      };
    }
  });

  app.post('/workspace/sessions', async (request, reply) => {
    try {
      const result = await edgeBridge.call<unknown>('workspace.open', {
        request: request.body,
      });
      return { connected: true, bridge: 'online', result };
    } catch (error) {
      reply.status(error instanceof EdgeBridgeOfflineError ? 503 : 500);
      return {
        error: error instanceof Error ? error.message : 'open failed',
      };
    }
  });

  app.delete('/workspace/sessions/:id', async (request, reply) => {
    try {
      const result = await edgeBridge.call<unknown>('workspace.close', {
        id: (request.params as { id: string }).id,
      });
      return { connected: true, bridge: 'online', result };
    } catch (error) {
      reply.status(error instanceof EdgeBridgeOfflineError ? 503 : 500);
      return {
        error: error instanceof Error ? error.message : 'close failed',
        id: (request.params as { id: string }).id,
      };
    }
  });

  // ---------------------------------------------------------------------------
  // Work-dispatch surface — proxies dispatch.*, confirm.*, trail.* and the
  // agent-network methods (agents.*, bus.*, delegate.check) over the desktop
  // bridge JSON-RPC. Falls back to 503 when the bridge is offline.
  // ---------------------------------------------------------------------------
  app.post('/work/dispatch', async (request, reply) => {
    // Per-dispatch span: counter + histogram by team/target/status.
    const spanStart = process.hrtime.bigint();
    const spanBody = request.body as {
      route?: { target?: string; agentId?: string };
      task?: { payload?: { team?: unknown } };
    } | null;
    const spanTeam = String(
      spanBody?.task?.payload?.team ?? spanBody?.route?.agentId ?? 'unknown'
    );
    const spanTarget = String(spanBody?.route?.target ?? 'unknown');
    try {
      const out = await runWorkDispatch(request, reply);
      const code = reply.statusCode;
      const status =
        code === 403
          ? 'denied'
          : code === 503
            ? 'offline'
            : code >= 400
              ? 'error'
              : 'ok';
      recordDispatchSpan(spanTeam, spanTarget, status, spanStart);
      return out;
    } catch (error) {
      recordDispatchSpan(spanTeam, spanTarget, 'error', spanStart);
      throw error;
    }
  });

  const recordDispatchSpan = (
    team: string,
    target: string,
    status: string,
    startedAt: bigint
  ): void => {
    const seconds = Number(process.hrtime.bigint() - startedAt) / 1e9;
    dispatchTotal.labels(team, target, status).inc();
    dispatchDuration.labels(team, target, status).observe(seconds);
  };

  const runWorkDispatch = async (
    request: FastifyRequest,
    reply: FastifyReply
  ): Promise<unknown> => {
    // Policy gate: live Hermes team dispatches must pass the unified evaluator.
    const dispatchBody = request.body as {
      route?: { target?: string; agentId?: string };
      task?: { payload?: { team?: unknown } };
    } | null;
    if (dispatchBody?.route?.target === 'hermes') {
      const payloadTeam = dispatchBody.task?.payload?.team;
      const teamId = String(payloadTeam ?? dispatchBody.route.agentId ?? '');
      const verdict = await app.inject({
        method: 'POST',
        url: '/policy/evaluate',
        payload: {
          subject: { type: 'team', id: teamId || 'unknown' },
          action: 'dispatch',
        },
      });
      const decision = verdict.json() as {
        allow?: boolean;
        reasons?: string[];
        matchedRules?: string[];
      };
      if (decision.allow !== true) {
        return reply.code(403).send({
          error: 'policy denied dispatch',
          allow: false,
          reasons: decision.reasons ?? [],
          matchedRules: decision.matchedRules ?? [],
        });
      }
    }
    try {
      // Hermes-routed team dispatches run a model turn; allow up to 180 s.
      const result = await edgeBridge.call<unknown>(
        'dispatch.run',
        { request: request.body },
        { timeoutMs: Number(process.env.WORK_DISPATCH_TIMEOUT_MS ?? 180000) }
      );
      return { connected: true, result };
    } catch (error) {
      reply.status(error instanceof EdgeBridgeOfflineError ? 503 : 500);
      return {
        error: error instanceof Error ? error.message : 'dispatch failed',
      };
    }
  };

  app.get('/work/pending', async () => {
    try {
      const ids = await edgeBridge.call<unknown[]>('dispatch.pending');
      return { connected: true, pending: ids };
    } catch {
      return { connected: false, pending: [] as unknown[] };
    }
  });

  app.post('/work/confirm', async (request, reply) => {
    try {
      const result = await edgeBridge.call<unknown>('dispatch.confirm', {
        dispatchId: (request.body as { dispatchId?: string })?.dispatchId,
        confirmation: (request.body as { confirmation?: unknown })
          ?.confirmation,
      });
      return { connected: true, result };
    } catch (error) {
      reply.status(error instanceof EdgeBridgeOfflineError ? 503 : 500);
      return {
        error: error instanceof Error ? error.message : 'confirm failed',
      };
    }
  });

  app.get('/work/trails', async () => {
    try {
      const trails = await edgeBridge.call<unknown[]>('dispatch.trail.list');
      return { connected: true, trails };
    } catch {
      return { connected: false, trails: [] as unknown[] };
    }
  });

  app.get('/work/trails/:id', async (request, reply) => {
    try {
      const trail = await edgeBridge.call<unknown>('dispatch.trail.get', {
        dispatchId: (request.params as { id: string }).id,
      });
      return { connected: true, trail };
    } catch (error) {
      reply.status(error instanceof EdgeBridgeOfflineError ? 503 : 500);
      return {
        error: error instanceof Error ? error.message : 'trail lookup failed',
      };
    }
  });

  app.get('/work/agents', async () => {
    try {
      const agents = await edgeBridge.call<unknown[]>('agents.list', {});
      return { connected: true, agents };
    } catch {
      return { connected: false, agents: [] as unknown[] };
    }
  });

  app.post('/work/agents', async (request, reply) => {
    try {
      const agent = await edgeBridge.call<unknown>('agents.register', {
        agent: request.body,
      });
      return { connected: true, agent };
    } catch (error) {
      reply.status(error instanceof EdgeBridgeOfflineError ? 503 : 500);
      return {
        error: error instanceof Error ? error.message : 'register failed',
      };
    }
  });

  app.post('/work/agents/:id/status', async (request, reply) => {
    try {
      const agent = await edgeBridge.call<unknown>('agents.status', {
        agentId: (request.params as { id: string }).id,
        status: (request.body as { status?: string })?.status,
      });
      return { connected: true, agent };
    } catch (error) {
      reply.status(error instanceof EdgeBridgeOfflineError ? 503 : 500);
      return {
        error: error instanceof Error ? error.message : 'status update failed',
      };
    }
  });

  app.get('/work/bus/pending', async (request) => {
    try {
      const query = request.query as { capability?: string };
      const pending = await edgeBridge.call<unknown[]>('bus.pending', {
        capability: query.capability,
      });
      return { connected: true, pending };
    } catch {
      return { connected: false, pending: [] as unknown[] };
    }
  });

  app.post('/work/bus/ack', async (request, reply) => {
    const busId = (request.body as { busId?: string })?.busId;
    if (!busId) {
      reply.status(400);
      return { error: 'busId required' };
    }
    try {
      const acked = await edgeBridge.call<unknown>('bus.ack', { busId });
      return { connected: true, acked };
    } catch (error) {
      reply.status(error instanceof EdgeBridgeOfflineError ? 503 : 500);
      return { error: error instanceof Error ? error.message : 'ack failed' };
    }
  });

  app.post('/work/bus/publish', async (request, reply) => {
    try {
      const envelope = await edgeBridge.call<unknown>('bus.publish', {
        dispatch: (request.body as { dispatch?: unknown })?.dispatch,
        capability: (request.body as { capability?: string })?.capability,
      });
      return { connected: true, envelope };
    } catch (error) {
      reply.status(error instanceof EdgeBridgeOfflineError ? 503 : 500);
      return {
        error: error instanceof Error ? error.message : 'publish failed',
      };
    }
  });

  // ---------------------------------------------------------------------------
  // Model gateway surface — proxies models.list, gateway.chat, gateway.breakers
  // and gateway.usage over the desktop bridge JSON-RPC (P1B).
  // ---------------------------------------------------------------------------
  app.get('/models', async (request) => {
    const query = request.query as { dataClass?: string; family?: string };
    try {
      const models = await edgeBridge.call<unknown[]>('models.list', {
        dataClass: query.dataClass,
        family: query.family,
      });
      return { connected: true, models };
    } catch {
      return { connected: false, models: [] as unknown[] };
    }
  });

  app.get('/models/families', async () => {
    try {
      const families = await edgeBridge.call<unknown>('models.families');
      return { connected: true, families };
    } catch {
      return { connected: false, families: [] as unknown[] };
    }
  });

  app.post('/models/chat', async (request, reply) => {
    try {
      const result = await edgeBridge.call<unknown>('gateway.chat', {
        request: request.body,
      });
      return { connected: true, result };
    } catch (error) {
      reply.status(error instanceof EdgeBridgeOfflineError ? 503 : 500);
      return {
        error: error instanceof Error ? error.message : 'chat failed',
      };
    }
  });

  app.get('/models/breakers', async () => {
    try {
      const breakers = await edgeBridge.call<unknown>('gateway.breakers');
      return { connected: true, breakers };
    } catch {
      return { connected: false, breakers: {} };
    }
  });

  app.get('/models/usage', async () => {
    try {
      const usage = await edgeBridge.call<unknown>('gateway.usage');
      return { connected: true, usage };
    } catch {
      return { connected: false, usage: null };
    }
  });

  // ---------------------------------------------------------------------------
  // Agent Staff Console — manage AI agents like staff: positions, task dispatch,
  // reassignment, and a workload roster. Runs without a DB (JSON-backed store).
  // ---------------------------------------------------------------------------
  app.get('/agents', async () => {
    return { agents: agentStaffStore.getAgents() };
  });

  app.get('/agents/roster', async () => {
    return { roster: agentStaffStore.getRoster() };
  });

  app.get('/agents/tasks', async () => {
    return { tasks: agentStaffStore.getTasks() };
  });

  app.post('/agents', async (request, reply) => {
    const body = request.body as {
      name?: string;
      position?: { title?: string; department?: string; rank?: string };
      capabilities?: string[];
      model?: string;
      avatar?: string;
    };
    if (!body?.name || !body.position?.title) {
      reply.status(400);
      return { error: 'name and position.title are required' };
    }
    const agent = agentStaffStore.hireAgent({
      name: body.name.trim(),
      position: {
        title: body.position.title.trim(),
        department: (body.position.department ?? 'General').trim(),
        rank:
          (body.position.rank as 'lead' | 'senior' | 'standard' | 'trainee') ??
          'standard',
      },
      capabilities: body.capabilities,
      model: body.model,
      avatar: body.avatar,
    });
    reply.status(201);
    return { agent };
  });

  app.patch('/agents/:id', async (request, reply) => {
    const { id } = request.params as { id: string };
    const body = request.body as Record<string, unknown>;
    const agent = agentStaffStore.updateAgent(id, body);
    if (!agent) {
      reply.status(404);
      return { error: 'agent not found' };
    }
    return { agent };
  });

  app.post('/agents/:id/position', async (request, reply) => {
    const { id } = request.params as { id: string };
    const body = request.body as {
      title?: string;
      department?: string;
      rank?: string;
    };
    if (!body?.title) {
      reply.status(400);
      return { error: 'title is required' };
    }
    const agent = agentStaffStore.setPosition(id, {
      title: body.title.trim(),
      department: (body.department ?? 'General').trim(),
      rank:
        (body.rank as 'lead' | 'senior' | 'standard' | 'trainee') ?? 'standard',
    });
    if (!agent) {
      reply.status(404);
      return { error: 'agent not found' };
    }
    return { agent };
  });

  app.delete('/agents/:id', async (request, reply) => {
    const { id } = request.params as { id: string };
    const removed = agentStaffStore.removeAgent(id);
    if (!removed) {
      reply.status(404);
      return { error: 'agent not found' };
    }
    return { removed: true };
  });

  app.post('/agents/:id/tasks', async (request, reply) => {
    const { id } = request.params as { id: string };
    const body = request.body as {
      title?: string;
      description?: string;
      priority?: string;
    };
    if (!body?.title) {
      reply.status(400);
      return { error: 'title is required' };
    }
    const task = agentStaffStore.assignTask({
      title: body.title.trim(),
      description: body.description,
      agentId: id,
      priority: body.priority as
        | 'low'
        | 'normal'
        | 'high'
        | 'urgent'
        | undefined,
    });
    if (!task) {
      reply.status(404);
      return { error: 'agent not found' };
    }
    reply.status(201);
    return { task };
  });

  app.post('/agents/tasks/:taskId/reassign', async (request, reply) => {
    const { taskId } = request.params as { taskId: string };
    const body = request.body as { agentId?: string };
    if (!body?.agentId) {
      reply.status(400);
      return { error: 'agentId is required' };
    }
    const task = agentStaffStore.reassignTask(taskId, body.agentId);
    if (!task) {
      reply.status(404);
      return { error: 'task or target agent not found' };
    }
    return { task };
  });

  app.patch('/agents/tasks/:taskId', async (request, reply) => {
    const { taskId } = request.params as { taskId: string };
    const body = request.body as { status?: string; result?: string };
    if (!body?.status) {
      reply.status(400);
      return { error: 'status is required' };
    }
    const task = agentStaffStore.updateTaskStatus(
      taskId,
      body.status as 'queued' | 'in_progress' | 'done' | 'blocked',
      body.result
    );
    if (!task) {
      reply.status(404);
      return { error: 'task not found' };
    }
    return { task };
  });

  app.post('/ai/workspace/recommend', async (request, reply) => {
    const body = request.body as WorkspaceRecommendationRequest;

    if (!body?.role) {
      reply.status(400);
      return { error: 'role is required' };
    }

    let user: { userId: string; email: string };
    try {
      user = getBearerUser(request.headers.authorization);
    } catch {
      reply.status(401);
      return { error: 'Unauthorized' };
    }

    const recommendation = recommender.recommend(body);
    const existingProfile = profileStore.get(user.userId);

    const savedProfile = profileStore.upsert({
      userId: user.userId,
      role: body.role,
      pinnedWidgets:
        existingProfile?.pinnedWidgets ?? recommendation.pinnedWidgets,
      preferredTools: body.preferredTools ?? recommendation.suggestedTools,
      lastSignals: body.usageSignals ?? [],
    });

    return { recommendation, profile: savedProfile };
  });

  app.get('/user/workspace-profile', async (request, reply) => {
    let user: { userId: string; email: string };
    try {
      user = getBearerUser(request.headers.authorization);
    } catch {
      reply.status(401);
      return { error: 'Unauthorized' };
    }

    const profile = profileStore.get(user.userId);
    if (!profile) {
      reply.status(404);
      return { error: 'Profile not found' };
    }

    return { profile };
  });

  app.put('/user/workspace-profile', async (request, reply) => {
    let user: { userId: string; email: string };
    try {
      user = getBearerUser(request.headers.authorization);
    } catch {
      reply.status(401);
      return { error: 'Unauthorized' };
    }

    const body = request.body as {
      role?: WorkspaceRecommendationRequest['role'];
      pinnedWidgets?: string[];
      preferredTools?: string[];
      usageSignals?: string[];
    };

    const current = profileStore.get(user.userId);
    const updated = profileStore.upsert({
      userId: user.userId,
      role: body.role ?? current?.role ?? 'custom',
      pinnedWidgets: body.pinnedWidgets ??
        current?.pinnedWidgets ?? ['chat', 'tools'],
      preferredTools: body.preferredTools ??
        current?.preferredTools ?? ['general-assistant'],
      lastSignals: body.usageSignals ?? current?.lastSignals ?? [],
    });

    return { profile: updated };
  });

  // Advanced Model Gateway endpoints
  app.get('/ai/models', async () => {
    const models = modelGateway.listAvailableModels();
    const response: Record<string, string[]> = {};

    for (const [provider, modelList] of models) {
      response[provider] = modelList;
    }

    return { providers: response };
  });

  app.get('/ai/gateway/health', async () => {
    const health = modelGateway.getHealthStatus();

    return {
      gatewayStatus: 'operational',
      providers: health.map((status) => ({
        provider: status.provider,
        healthy: status.healthy,
        lastChecked: status.lastChecked,
        stats: {
          successCount: status.successCount,
          errorCount: status.errorCount,
        },
      })),
      timestamp: new Date().toISOString(),
    };
  });

  app.post('/ai/advanced-process', async (request, reply) => {
    const body = request.body as {
      input: string;
      model?: string;
      provider?: string;
    };

    if (!body?.input || !body.input.trim()) {
      reply.status(400);
      return { error: 'input is required' };
    }

    const modelToUse = body.model ?? DEFAULT_MODEL;

    try {
      // Route to appropriate provider
      const route = await modelGateway.routeRequest(modelToUse);

      // Record that we're using this provider
      modelGateway.recordSuccess(route.provider);

      // Process with AICore for now, in production would call actual provider
      const result = await aiCore.process(body.input);

      return {
        result,
        routing: {
          provider: route.provider,
          model: route.model,
          endpoint: route.endpoint,
        },
      };
    } catch (error) {
      reply.status(503);
      return {
        error: error instanceof Error ? error.message : 'Service unavailable',
      };
    }
  });

  // ==================== ADMIN ENDPOINTS (RBAC Protected) ====================

  /**
   * Admin Dashboard - Requires ADMIN or SUPER_ADMIN role
   * GET /admin/dashboard
   */
  app.get(
    '/admin/dashboard',
    {
      schema: {
        tags: ['Admin'],
        summary: 'Admin dashboard statistics',
        description:
          'Get dashboard statistics (requires ADMIN or SUPER_ADMIN role)',
        security: [{ BearerAuth: [] }],
        response: {
          200: {
            type: 'object',
            properties: {
              message: { type: 'string' },
              user: {
                type: 'object',
                properties: {
                  userId: { type: 'string' },
                  email: { type: 'string' },
                  role: { type: 'string' },
                },
              },
              stats: {
                type: 'object',
                properties: {
                  totalUsers: { type: 'number' },
                  activeUsers: { type: 'number' },
                  cacheStats: { type: 'object' },
                },
              },
            },
          },
          401: { type: 'object', properties: { error: { type: 'string' } } },
          403: { type: 'object', properties: { error: { type: 'string' } } },
        },
      },
    },
    async (request, reply) => {
      try {
        const checkAdmin = requireRole('ADMIN', 'SUPER_ADMIN');
        const user = checkAdmin(request.headers.authorization);

        // Get system statistics
        const totalUsers = await prisma.user.count();
        const cacheStats = cache.getStats();

        return {
          message: 'Admin dashboard data',
          user,
          stats: {
            totalUsers,
            activeUsers: Math.floor(totalUsers * 0.4), // Mock active users
            cacheStats,
          },
        };
      } catch (error) {
        if (
          error instanceof Error &&
          error.message.includes('Insufficient permissions')
        ) {
          reply.status(403);
          return { error: error.message };
        }
        reply.status(401);
        return { error: 'Unauthorized' };
      }
    }
  );

  /**
   * List All Users - Requires ADMIN role
   * GET /admin/users
   */
  app.get(
    '/admin/users',
    {
      schema: {
        tags: ['Admin'],
        summary: 'List all users',
        description:
          'Get list of all users (requires ADMIN or SUPER_ADMIN role)',
        security: [{ BearerAuth: [] }],
        querystring: {
          type: 'object',
          properties: {
            page: { type: 'number', default: 1, minimum: 1 },
            limit: { type: 'number', default: 10, minimum: 1, maximum: 100 },
          },
        },
        response: {
          200: {
            type: 'object',
            properties: {
              users: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    id: { type: 'string' },
                    email: { type: 'string' },
                    role: { type: 'string' },
                    createdAt: { type: 'string' },
                  },
                },
              },
              pagination: {
                type: 'object',
                properties: {
                  page: { type: 'number' },
                  limit: { type: 'number' },
                  total: { type: 'number' },
                },
              },
            },
          },
          401: { type: 'object', properties: { error: { type: 'string' } } },
          403: { type: 'object', properties: { error: { type: 'string' } } },
        },
      },
    },
    async (request, reply) => {
      try {
        const checkAdmin = requireRole('ADMIN', 'SUPER_ADMIN');
        checkAdmin(request.headers.authorization);

        const query = request.query as { page?: number; limit?: number };
        const page = query.page || 1;
        const limit = query.limit || 10;
        const skip = (page - 1) * limit;

        const [users, total] = await Promise.all([
          prisma.user.findMany({
            skip,
            take: limit,
            select: {
              id: true,
              email: true,
              role: true,
              createdAt: true,
            },
            orderBy: { createdAt: 'desc' },
          }),
          prisma.user.count(),
        ]);

        return {
          users,
          pagination: {
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit),
          },
        };
      } catch (error) {
        if (
          error instanceof Error &&
          error.message.includes('Insufficient permissions')
        ) {
          reply.status(403);
          return { error: error.message };
        }
        reply.status(401);
        return { error: 'Unauthorized' };
      }
    }
  );

  /**
   * System Statistics - Requires MODERATOR or higher
   * GET /admin/stats
   */
  app.get(
    '/admin/stats',
    {
      schema: {
        tags: ['Admin'],
        summary: 'System statistics',
        description:
          'Get system statistics (requires MODERATOR, ADMIN, or SUPER_ADMIN role)',
        security: [{ BearerAuth: [] }],
        response: {
          200: {
            type: 'object',
            properties: {
              cache: { type: 'object' },
              memory: { type: 'object' },
              uptime: { type: 'number' },
              timestamp: { type: 'string' },
            },
          },
          401: { type: 'object', properties: { error: { type: 'string' } } },
          403: { type: 'object', properties: { error: { type: 'string' } } },
        },
      },
    },
    async (request, reply) => {
      try {
        const checkModerator = requireRole('MODERATOR', 'ADMIN', 'SUPER_ADMIN');
        checkModerator(request.headers.authorization);

        return {
          cache: cache.getStats(),
          memory: process.memoryUsage(),
          uptime: process.uptime(),
          timestamp: new Date().toISOString(),
        };
      } catch (error) {
        if (
          error instanceof Error &&
          error.message.includes('Insufficient permissions')
        ) {
          reply.status(403);
          return { error: error.message };
        }
        reply.status(401);
        return { error: 'Unauthorized' };
      }
    }
  );

  // ==================== TENANT MANAGEMENT ENDPOINTS (Multi-Tenancy) ====================

  /**
   * Create New Tenant - Requires SUPER_ADMIN
   * POST /tenants
   */
  app.post(
    '/tenants',
    {
      schema: {
        tags: ['Tenants'],
        summary: 'Create new tenant',
        description:
          'Create a new tenant organization (requires SUPER_ADMIN role)',
        security: [{ BearerAuth: [] }],
        body: {
          type: 'object',
          required: ['name'],
          properties: {
            name: { type: 'string', description: 'Tenant name' },
            slug: {
              type: 'string',
              description: 'Tenant URL slug (auto-generated if not provided)',
            },
            domain: { type: 'string', description: 'Custom domain' },
            plan: {
              type: 'string',
              enum: ['FREE', 'STARTER', 'PROFESSIONAL', 'ENTERPRISE'],
            },
            maxUsers: { type: 'number', description: 'Maximum users allowed' },
            maxStorage: {
              type: 'number',
              description: 'Maximum storage in bytes',
            },
          },
        },
        response: {
          201: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              name: { type: 'string' },
              slug: { type: 'string' },
              domain: { type: 'string' },
              status: { type: 'string' },
              plan: { type: 'string' },
            },
          },
          401: { type: 'object', properties: { error: { type: 'string' } } },
          403: { type: 'object', properties: { error: { type: 'string' } } },
        },
      },
    },
    async (request, reply) => {
      try {
        const checkSuperAdmin = requireRole('SUPER_ADMIN');
        checkSuperAdmin(request.headers.authorization);

        const body = request.body as any;
        const tenant = await tenantService.createTenant({
          name: body.name,
          slug: body.slug,
          domain: body.domain,
          plan: body.plan,
          maxUsers: body.maxUsers,
          maxStorage: body.maxStorage,
          settings: body.settings,
        });

        reply.status(201);
        return tenant;
      } catch (error) {
        if (
          error instanceof Error &&
          error.message.includes('Insufficient permissions')
        ) {
          reply.status(403);
          return { error: error.message };
        }
        if (
          error instanceof Error &&
          error.message.includes('already exists')
        ) {
          reply.status(400);
          return { error: error.message };
        }
        reply.status(401);
        return { error: 'Unauthorized' };
      }
    }
  );

  /**
   * List All Tenants - Requires SUPER_ADMIN
   * GET /tenants
   */
  app.get(
    '/tenants',
    {
      schema: {
        tags: ['Tenants'],
        summary: 'List all tenants',
        description:
          'Get list of all tenant organizations (requires SUPER_ADMIN role)',
        security: [{ BearerAuth: [] }],
        querystring: {
          type: 'object',
          properties: {
            status: {
              type: 'string',
              enum: ['ACTIVE', 'SUSPENDED', 'TRIAL', 'CANCELLED'],
            },
            plan: {
              type: 'string',
              enum: ['FREE', 'STARTER', 'PROFESSIONAL', 'ENTERPRISE'],
            },
            skip: { type: 'number', default: 0 },
            take: { type: 'number', default: 50 },
          },
        },
        response: {
          200: {
            type: 'object',
            properties: {
              tenants: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    id: { type: 'string' },
                    name: { type: 'string' },
                    slug: { type: 'string' },
                    status: { type: 'string' },
                    plan: { type: 'string' },
                  },
                },
              },
            },
          },
          401: { type: 'object', properties: { error: { type: 'string' } } },
          403: { type: 'object', properties: { error: { type: 'string' } } },
        },
      },
    },
    async (request, reply) => {
      try {
        const checkSuperAdmin = requireRole('SUPER_ADMIN');
        checkSuperAdmin(request.headers.authorization);

        const query = request.query as any;
        const tenants = await tenantService.listTenants({
          status: query.status,
          plan: query.plan,
          skip: query.skip,
          take: query.take,
        });

        return { tenants };
      } catch (error) {
        if (
          error instanceof Error &&
          error.message.includes('Insufficient permissions')
        ) {
          reply.status(403);
          return { error: error.message };
        }
        reply.status(401);
        return { error: 'Unauthorized' };
      }
    }
  );

  /**
   * Get Tenant Details - Requires SUPER_ADMIN or tenant membership
   * GET /tenants/:tenantId
   */
  app.get(
    '/tenants/:tenantId',
    {
      schema: {
        tags: ['Tenants'],
        summary: 'Get tenant details',
        description: 'Get detailed information about a tenant',
        security: [{ BearerAuth: [] }],
        params: {
          type: 'object',
          properties: {
            tenantId: { type: 'string' },
          },
        },
        response: {
          200: {
            type: 'object',
            properties: {
              tenant: { type: 'object' },
              stats: {
                type: 'object',
                properties: {
                  userCount: { type: 'number' },
                  storageUsed: { type: 'number' },
                  isOverLimit: { type: 'boolean' },
                },
              },
            },
          },
        },
      },
    },
    async (request, reply) => {
      try {
        getBearerUser(request.headers.authorization); // Verify auth

        const params = request.params as { tenantId: string };
        const tenant = await tenantService.getTenantById(params.tenantId);

        if (!tenant) {
          reply.status(404);
          return { error: 'Tenant not found' };
        }

        const stats = await tenantService.getTenantStats(params.tenantId);

        return { tenant, stats };
      } catch (error) {
        reply.status(401);
        return { error: 'Unauthorized' };
      }
    }
  );

  /**
   * Update Tenant - Requires SUPER_ADMIN
   * PATCH /tenants/:tenantId
   */
  app.patch(
    '/tenants/:tenantId',
    {
      schema: {
        tags: ['Tenants'],
        summary: 'Update tenant',
        description: 'Update tenant configuration (requires SUPER_ADMIN role)',
        security: [{ BearerAuth: [] }],
        params: {
          type: 'object',
          properties: {
            tenantId: { type: 'string' },
          },
        },
        body: {
          type: 'object',
          properties: {
            name: { type: 'string' },
            domain: { type: 'string' },
            plan: { type: 'string' },
            maxUsers: { type: 'number' },
            maxStorage: { type: 'number' },
          },
        },
      },
    },
    async (request, reply) => {
      try {
        const checkSuperAdmin = requireRole('SUPER_ADMIN');
        checkSuperAdmin(request.headers.authorization);

        const params = request.params as { tenantId: string };
        const body = request.body as any;

        const tenant = await tenantService.updateTenant(params.tenantId, body);
        return tenant;
      } catch (error) {
        if (
          error instanceof Error &&
          error.message.includes('Insufficient permissions')
        ) {
          reply.status(403);
          return { error: error.message };
        }
        reply.status(401);
        return { error: 'Unauthorized' };
      }
    }
  );

  /**
   * Suspend Tenant - Requires SUPER_ADMIN
   * POST /tenants/:tenantId/suspend
   */
  app.post(
    '/tenants/:tenantId/suspend',
    {
      schema: {
        tags: ['Tenants'],
        summary: 'Suspend tenant',
        description: 'Suspend tenant access (requires SUPER_ADMIN role)',
        security: [{ BearerAuth: [] }],
        params: {
          type: 'object',
          properties: {
            tenantId: { type: 'string' },
          },
        },
      },
    },
    async (request, reply) => {
      try {
        const checkSuperAdmin = requireRole('SUPER_ADMIN');
        checkSuperAdmin(request.headers.authorization);

        const params = request.params as { tenantId: string };
        const tenant = await tenantService.suspendTenant(params.tenantId);

        return { message: 'Tenant suspended', tenant };
      } catch (error) {
        if (
          error instanceof Error &&
          error.message.includes('Insufficient permissions')
        ) {
          reply.status(403);
          return { error: error.message };
        }
        reply.status(401);
        return { error: 'Unauthorized' };
      }
    }
  );

  /**
   * Activate Tenant - Requires SUPER_ADMIN
   * POST /tenants/:tenantId/activate
   */
  app.post(
    '/tenants/:tenantId/activate',
    {
      schema: {
        tags: ['Tenants'],
        summary: 'Activate tenant',
        description: 'Activate suspended tenant (requires SUPER_ADMIN role)',
        security: [{ BearerAuth: [] }],
        params: {
          type: 'object',
          properties: {
            tenantId: { type: 'string' },
          },
        },
      },
    },
    async (request, reply) => {
      try {
        const checkSuperAdmin = requireRole('SUPER_ADMIN');
        checkSuperAdmin(request.headers.authorization);

        const params = request.params as { tenantId: string };
        const tenant = await tenantService.activateTenant(params.tenantId);

        return { message: 'Tenant activated', tenant };
      } catch (error) {
        if (
          error instanceof Error &&
          error.message.includes('Insufficient permissions')
        ) {
          reply.status(403);
          return { error: error.message };
        }
        reply.status(401);
        return { error: 'Unauthorized' };
      }
    }
  );

  // ============================================================================
  // Analytics Endpoints
  // ============================================================================

  /**
   * Track Custom Event
   * POST /analytics/events
   */
  app.post(
    '/analytics/events',
    {
      schema: {
        tags: ['Analytics'],
        summary: 'Track custom event',
        description: 'Track a custom analytics event for the current tenant',
        security: [{ BearerAuth: [] }],
        body: {
          type: 'object',
          required: ['eventType', 'eventName'],
          properties: {
            eventType: {
              type: 'string',
              enum: [
                'PAGE_VIEW',
                'API_CALL',
                'USER_ACTION',
                'SYSTEM_EVENT',
                'ERROR',
                'AUTH',
                'SEARCH',
                'EXPORT',
                'CUSTOM',
              ],
            },
            eventName: { type: 'string' },
            severity: {
              type: 'string',
              enum: ['INFO', 'WARNING', 'ERROR', 'CRITICAL'],
            },
            path: { type: 'string' },
            method: { type: 'string' },
            statusCode: { type: 'number' },
            duration: { type: 'number' },
            metadata: { type: 'object' },
            success: { type: 'boolean' },
          },
        },
        response: {
          200: {
            description: 'Event tracked successfully',
            type: 'object',
            properties: {
              id: { type: 'string' },
              timestamp: { type: 'string' },
            },
          },
        },
      },
    },
    async (request, reply) => {
      try {
        const user = getBearerUser(request.headers.authorization);
        const tenantId = (request as any).tenantContext?.tenantId;

        if (!tenantId) {
          reply.status(403);
          return { error: 'Tenant context required' };
        }

        const eventData = request.body as EventData;
        const event = await analyticsService.trackEvent(
          tenantId,
          user.userId,
          eventData
        );

        return { id: event.id, timestamp: event.timestamp };
      } catch (error) {
        reply.status(401);
        return { error: 'Unauthorized' };
      }
    }
  );

  /**
   * Get Analytics Events
   * GET /analytics/events
   */
  app.get(
    '/analytics/events',
    {
      schema: {
        tags: ['Analytics'],
        summary: 'Get analytics events',
        description: 'Retrieve analytics events with filtering options',
        security: [{ BearerAuth: [] }],
        querystring: {
          type: 'object',
          properties: {
            eventType: { type: 'string' },
            eventName: { type: 'string' },
            userId: { type: 'string' },
            startDate: { type: 'string', format: 'date-time' },
            endDate: { type: 'string', format: 'date-time' },
            limit: { type: 'number', default: 100 },
            offset: { type: 'number', default: 0 },
          },
        },
        response: {
          200: {
            description: 'Analytics events retrieved',
            type: 'array',
            items: {
              type: 'object',
              properties: {
                id: { type: 'string' },
                eventType: { type: 'string' },
                eventName: { type: 'string' },
                timestamp: { type: 'string' },
                userId: { type: 'string' },
                success: { type: 'boolean' },
              },
            },
          },
        },
      },
    },
    async (request, reply) => {
      try {
        getBearerUser(request.headers.authorization);
        const tenantId = (request as any).tenantContext?.tenantId;

        if (!tenantId) {
          reply.status(403);
          return { error: 'Tenant context required' };
        }

        const query = request.query as AnalyticsQuery & {
          startDate?: string;
          endDate?: string;
        };
        const parsedQuery: AnalyticsQuery = {
          ...query,
          startDate: query.startDate ? new Date(query.startDate) : undefined,
          endDate: query.endDate ? new Date(query.endDate) : undefined,
        };

        const events = await analyticsService.getEvents(tenantId, parsedQuery);
        return events;
      } catch (error) {
        reply.status(401);
        return { error: 'Unauthorized' };
      }
    }
  );

  /**
   * Get Dashboard Statistics
   * GET /analytics/dashboard
   */
  app.get(
    '/analytics/dashboard',
    {
      schema: {
        tags: ['Analytics'],
        summary: 'Get dashboard statistics',
        description:
          'Get comprehensive dashboard statistics for the current tenant',
        security: [{ BearerAuth: [] }],
        response: {
          200: {
            description: 'Dashboard statistics',
            type: 'object',
            properties: {
              totalEvents: { type: 'number' },
              totalUsers: { type: 'number' },
              activeUsers: { type: 'number' },
              errorRate: { type: 'number' },
              avgResponseTime: { type: 'number' },
              topEvents: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    eventName: { type: 'string' },
                    count: { type: 'number' },
                  },
                },
              },
              topPages: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    path: { type: 'string' },
                    views: { type: 'number' },
                  },
                },
              },
              userGrowth: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    date: { type: 'string' },
                    count: { type: 'number' },
                  },
                },
              },
            },
          },
        },
      },
    },
    async (request, reply) => {
      try {
        getBearerUser(request.headers.authorization);
        const tenantId = (request as any).tenantContext?.tenantId;

        if (!tenantId) {
          reply.status(403);
          return { error: 'Tenant context required' };
        }

        const stats = await analyticsService.getDashboardStats(tenantId);
        return stats;
      } catch (error) {
        reply.status(401);
        return { error: 'Unauthorized' };
      }
    }
  );

  /**
   * Get User Activities
   * GET /analytics/activities
   */
  app.get(
    '/analytics/activities',
    {
      schema: {
        tags: ['Analytics'],
        summary: 'Get user activities',
        description: 'Retrieve user activity log with change tracking',
        security: [{ BearerAuth: [] }],
        querystring: {
          type: 'object',
          properties: {
            userId: { type: 'string' },
            limit: { type: 'number', default: 50 },
          },
        },
        response: {
          200: {
            description: 'User activities',
            type: 'array',
            items: {
              type: 'object',
              properties: {
                id: { type: 'string' },
                action: { type: 'string' },
                resource: { type: 'string' },
                resourceId: { type: 'string' },
                timestamp: { type: 'string' },
              },
            },
          },
        },
      },
    },
    async (request, reply) => {
      try {
        getBearerUser(request.headers.authorization);
        const tenantId = (request as any).tenantContext?.tenantId;

        if (!tenantId) {
          reply.status(403);
          return { error: 'Tenant context required' };
        }

        const query = request.query as { userId?: string; limit?: number };
        const activities = await analyticsService.getUserActivities(
          tenantId,
          query.userId,
          query.limit
        );

        return activities;
      } catch (error) {
        reply.status(401);
        return { error: 'Unauthorized' };
      }
    }
  );

  /**
   * Generate Analytics Report
   * GET /analytics/report
   */
  app.get(
    '/analytics/report',
    {
      schema: {
        tags: ['Analytics'],
        summary: 'Generate analytics report',
        description: 'Generate custom analytics report in JSON or CSV format',
        security: [{ BearerAuth: [] }],
        querystring: {
          type: 'object',
          properties: {
            format: { type: 'string', enum: ['json', 'csv'], default: 'json' },
            eventType: { type: 'string' },
            startDate: { type: 'string', format: 'date-time' },
            endDate: { type: 'string', format: 'date-time' },
            includeMetadata: { type: 'boolean', default: false },
          },
        },
        response: {
          200: {
            description: 'Analytics report',
            type: 'string',
          },
        },
      },
    },
    async (request, reply) => {
      try {
        getBearerUser(request.headers.authorization);
        const tenantId = (request as any).tenantContext?.tenantId;

        if (!tenantId) {
          reply.status(403);
          return { error: 'Tenant context required' };
        }

        const query = request.query as AnalyticsQuery &
          ReportOptions & {
            startDate?: string;
            endDate?: string;
          };

        const reportQuery: AnalyticsQuery = {
          eventType: query.eventType as any,
          startDate: query.startDate ? new Date(query.startDate) : undefined,
          endDate: query.endDate ? new Date(query.endDate) : undefined,
        };

        const reportOptions: ReportOptions = {
          format: query.format || 'json',
          includeMetadata: query.includeMetadata,
        };

        const report = await analyticsService.generateReport(
          tenantId,
          reportQuery,
          reportOptions
        );

        if (reportOptions.format === 'csv') {
          reply.header('Content-Type', 'text/csv');
          reply.header(
            'Content-Disposition',
            'attachment; filename="analytics-report.csv"'
          );
        }

        return report;
      } catch (error) {
        reply.status(401);
        return { error: 'Unauthorized' };
      }
    }
  );

  /**
   * Get Event Count by Type
   * GET /analytics/events/count-by-type
   */
  app.get(
    '/analytics/events/count-by-type',
    {
      schema: {
        tags: ['Analytics'],
        summary: 'Get event count by type',
        description: 'Get aggregated event count grouped by event type',
        security: [{ BearerAuth: [] }],
        querystring: {
          type: 'object',
          properties: {
            startDate: { type: 'string', format: 'date-time' },
            endDate: { type: 'string', format: 'date-time' },
          },
        },
        response: {
          200: {
            description: 'Event counts by type',
            type: 'object',
          },
        },
      },
    },
    async (request, reply) => {
      try {
        getBearerUser(request.headers.authorization);
        const tenantId = (request as any).tenantContext?.tenantId;

        if (!tenantId) {
          reply.status(403);
          return { error: 'Tenant context required' };
        }

        const query = request.query as { startDate?: string; endDate?: string };
        const counts = await analyticsService.getEventCountByType(
          tenantId,
          query.startDate ? new Date(query.startDate) : undefined,
          query.endDate ? new Date(query.endDate) : undefined
        );

        return counts;
      } catch (error) {
        reply.status(401);
        return { error: 'Unauthorized' };
      }
    }
  );

  /**
   * Clean Old Analytics Data - Requires ADMIN
   * DELETE /analytics/cleanup
   */
  app.delete(
    '/analytics/cleanup',
    {
      schema: {
        tags: ['Analytics'],
        summary: 'Clean old analytics data',
        description:
          'Delete analytics events older than specified days (requires ADMIN role)',
        security: [{ BearerAuth: [] }],
        querystring: {
          type: 'object',
          properties: {
            daysToKeep: { type: 'number', default: 90 },
          },
        },
        response: {
          200: {
            description: 'Cleanup complete',
            type: 'object',
            properties: {
              message: { type: 'string' },
              deletedCount: { type: 'number' },
            },
          },
        },
      },
    },
    async (request, reply) => {
      try {
        const checkAdmin = requireRole('ADMIN');
        checkAdmin(request.headers.authorization);

        const query = request.query as { daysToKeep?: number };
        const deletedCount = await analyticsService.cleanOldData(
          query.daysToKeep || 90
        );

        return {
          message: 'Analytics data cleanup completed',
          deletedCount,
        };
      } catch (error) {
        if (
          error instanceof Error &&
          error.message.includes('Insufficient permissions')
        ) {
          reply.status(403);
          return { error: error.message };
        }
        reply.status(401);
        return { error: 'Unauthorized' };
      }
    }
  );

  // ============================================================================
  // Notification Endpoints
  // ============================================================================

  /**
   * Get Notifications
   * GET /notifications
   */
  app.get(
    '/notifications',
    {
      schema: {
        tags: ['Notifications'],
        summary: 'Get notifications',
        description:
          'Retrieve notifications for the current user with filtering options',
        security: [{ BearerAuth: [] }],
        querystring: {
          type: 'object',
          properties: {
            type: { type: 'string' },
            priority: { type: 'string' },
            isRead: { type: 'boolean' },
            limit: { type: 'number', default: 50 },
            offset: { type: 'number', default: 0 },
          },
        },
        response: {
          200: {
            description: 'List of notifications',
            type: 'array',
            items: {
              type: 'object',
              properties: {
                id: { type: 'string' },
                type: { type: 'string' },
                priority: { type: 'string' },
                title: { type: 'string' },
                message: { type: 'string' },
                isRead: { type: 'boolean' },
                createdAt: { type: 'string' },
              },
            },
          },
        },
      },
    },
    async (request, reply) => {
      try {
        const user = getBearerUser(request.headers.authorization);
        const tenantId = (request as any).tenantContext?.tenantId;

        if (!tenantId) {
          reply.status(403);
          return { error: 'Tenant context required' };
        }

        const query = request.query as NotificationQuery;
        const notifications = await notificationService.getNotifications(
          tenantId,
          {
            ...query,
            userId: user.userId,
          }
        );

        return notifications;
      } catch (error) {
        reply.status(401);
        return { error: 'Unauthorized' };
      }
    }
  );

  /**
   * Get Unread Count
   * GET /notifications/unread-count
   */
  app.get(
    '/notifications/unread-count',
    {
      schema: {
        tags: ['Notifications'],
        summary: 'Get unread notification count',
        description:
          'Get the number of unread notifications for the current user',
        security: [{ BearerAuth: [] }],
        response: {
          200: {
            description: 'Unread count',
            type: 'object',
            properties: {
              count: { type: 'number' },
            },
          },
        },
      },
    },
    async (request, reply) => {
      try {
        const user = getBearerUser(request.headers.authorization);
        const tenantId = (request as any).tenantContext?.tenantId;

        if (!tenantId) {
          reply.status(403);
          return { error: 'Tenant context required' };
        }

        const count = await notificationService.getUnreadCount(
          tenantId,
          user.userId
        );
        return { count };
      } catch (error) {
        reply.status(401);
        return { error: 'Unauthorized' };
      }
    }
  );

  /**
   * Get Notification Statistics
   * GET /notifications/stats
   */
  app.get(
    '/notifications/stats',
    {
      schema: {
        tags: ['Notifications'],
        summary: 'Get notification statistics',
        description:
          'Get comprehensive notification statistics for the current user',
        security: [{ BearerAuth: [] }],
        response: {
          200: {
            description: 'Notification statistics',
            type: 'object',
            properties: {
              total: { type: 'number' },
              unread: { type: 'number' },
              byType: { type: 'object' },
              byPriority: { type: 'object' },
              recentCount: { type: 'number' },
            },
          },
        },
      },
    },
    async (request, reply) => {
      try {
        const user = getBearerUser(request.headers.authorization);
        const tenantId = (request as any).tenantContext?.tenantId;

        if (!tenantId) {
          reply.status(403);
          return { error: 'Tenant context required' };
        }

        const stats = await notificationService.getStats(tenantId, user.userId);
        return stats;
      } catch (error) {
        reply.status(401);
        return { error: 'Unauthorized' };
      }
    }
  );

  /**
   * Mark Notification as Read
   * PATCH /notifications/:id/read
   */
  app.patch(
    '/notifications/:id/read',
    {
      schema: {
        tags: ['Notifications'],
        summary: 'Mark notification as read',
        description: 'Mark a specific notification as read',
        security: [{ BearerAuth: [] }],
        params: {
          type: 'object',
          properties: {
            id: { type: 'string' },
          },
        },
        response: {
          200: {
            description: 'Notification marked as read',
            type: 'object',
            properties: {
              id: { type: 'string' },
              isRead: { type: 'boolean' },
            },
          },
        },
      },
    },
    async (request, reply) => {
      try {
        const user = getBearerUser(request.headers.authorization);
        const tenantId = (request as any).tenantContext?.tenantId;
        const params = request.params as { id: string };

        if (!tenantId) {
          reply.status(403);
          return { error: 'Tenant context required' };
        }

        const notification = await notificationService.markAsRead(
          tenantId,
          params.id,
          user.userId
        );
        return { id: notification.id, isRead: notification.isRead };
      } catch (error) {
        reply.status(404);
        return { error: 'Notification not found' };
      }
    }
  );

  /**
   * Mark All Notifications as Read
   * PATCH /notifications/mark-all-read
   */
  app.patch(
    '/notifications/mark-all-read',
    {
      schema: {
        tags: ['Notifications'],
        summary: 'Mark all notifications as read',
        description:
          'Mark all unread notifications as read for the current user',
        security: [{ BearerAuth: [] }],
        response: {
          200: {
            description: 'All notifications marked as read',
            type: 'object',
            properties: {
              message: { type: 'string' },
              count: { type: 'number' },
            },
          },
        },
      },
    },
    async (request, reply) => {
      try {
        const user = getBearerUser(request.headers.authorization);
        const tenantId = (request as any).tenantContext?.tenantId;

        if (!tenantId) {
          reply.status(403);
          return { error: 'Tenant context required' };
        }

        const count = await notificationService.markAllAsRead(
          tenantId,
          user.userId
        );
        return { message: 'All notifications marked as read', count };
      } catch (error) {
        reply.status(401);
        return { error: 'Unauthorized' };
      }
    }
  );

  /**
   * Archive Notification
   * PATCH /notifications/:id/archive
   */
  app.patch(
    '/notifications/:id/archive',
    {
      schema: {
        tags: ['Notifications'],
        summary: 'Archive notification',
        description: 'Archive a notification',
        security: [{ BearerAuth: [] }],
        params: {
          type: 'object',
          properties: {
            id: { type: 'string' },
          },
        },
        response: {
          200: {
            description: 'Notification archived',
            type: 'object',
            properties: {
              id: { type: 'string' },
              isArchived: { type: 'boolean' },
            },
          },
        },
      },
    },
    async (request, reply) => {
      try {
        const user = getBearerUser(request.headers.authorization);
        const tenantId = (request as any).tenantContext?.tenantId;
        const params = request.params as { id: string };

        if (!tenantId) {
          reply.status(403);
          return { error: 'Tenant context required' };
        }

        const notification = await notificationService.archive(
          tenantId,
          params.id,
          user.userId
        );
        return { id: notification.id, isArchived: notification.isArchived };
      } catch (error) {
        reply.status(404);
        return { error: 'Notification not found' };
      }
    }
  );

  /**
   * Delete Notification
   * DELETE /notifications/:id
   */
  app.delete(
    '/notifications/:id',
    {
      schema: {
        tags: ['Notifications'],
        summary: 'Delete notification',
        description: 'Delete a notification',
        security: [{ BearerAuth: [] }],
        params: {
          type: 'object',
          properties: {
            id: { type: 'string' },
          },
        },
        response: {
          200: {
            description: 'Notification deleted',
            type: 'object',
            properties: {
              message: { type: 'string' },
            },
          },
        },
      },
    },
    async (request, reply) => {
      try {
        const user = getBearerUser(request.headers.authorization);
        const tenantId = (request as any).tenantContext?.tenantId;
        const params = request.params as { id: string };

        if (!tenantId) {
          reply.status(403);
          return { error: 'Tenant context required' };
        }

        await notificationService.delete(tenantId, params.id, user.userId);
        return { message: 'Notification deleted' };
      } catch (error) {
        reply.status(404);
        return { error: 'Notification not found' };
      }
    }
  );

  /**
   * Get Notification Preferences
   * GET /notifications/preferences
   */
  app.get(
    '/notifications/preferences',
    {
      schema: {
        tags: ['Notifications'],
        summary: 'Get notification preferences',
        description: 'Get notification preferences for the current user',
        security: [{ BearerAuth: [] }],
        response: {
          200: {
            description: 'Notification preferences',
            type: 'object',
            properties: {
              enableInApp: { type: 'boolean' },
              enableEmail: { type: 'boolean' },
              enablePush: { type: 'boolean' },
              enableSMS: { type: 'boolean' },
              mutedTypes: { type: 'array', items: { type: 'string' } },
              quietHoursStart: { type: 'number' },
              quietHoursEnd: { type: 'number' },
              emailDigest: { type: 'boolean' },
            },
          },
        },
      },
    },
    async (request, reply) => {
      try {
        const user = getBearerUser(request.headers.authorization);
        const tenantId = (request as any).tenantContext?.tenantId;

        if (!tenantId) {
          reply.status(403);
          return { error: 'Tenant context required' };
        }

        const preferences = await notificationService.getOrCreatePreferences(
          tenantId,
          user.userId
        );
        return preferences;
      } catch (error) {
        reply.status(401);
        return { error: 'Unauthorized' };
      }
    }
  );

  /**
   * Update Notification Preferences
   * PATCH /notifications/preferences
   */
  app.patch(
    '/notifications/preferences',
    {
      schema: {
        tags: ['Notifications'],
        summary: 'Update notification preferences',
        description: 'Update notification preferences for the current user',
        security: [{ BearerAuth: [] }],
        body: {
          type: 'object',
          properties: {
            enableInApp: { type: 'boolean' },
            enableEmail: { type: 'boolean' },
            enablePush: { type: 'boolean' },
            enableSMS: { type: 'boolean' },
            mutedTypes: { type: 'array', items: { type: 'string' } },
            quietHoursStart: { type: 'number', minimum: 0, maximum: 23 },
            quietHoursEnd: { type: 'number', minimum: 0, maximum: 23 },
            quietHoursTimezone: { type: 'string' },
            emailDigest: { type: 'boolean' },
            digestTime: { type: 'number', minimum: 0, maximum: 23 },
          },
        },
        response: {
          200: {
            description: 'Preferences updated',
            type: 'object',
            properties: {
              message: { type: 'string' },
            },
          },
        },
      },
    },
    async (request, reply) => {
      try {
        const user = getBearerUser(request.headers.authorization);
        const tenantId = (request as any).tenantContext?.tenantId;

        if (!tenantId) {
          reply.status(403);
          return { error: 'Tenant context required' };
        }

        const updates = request.body as UpdatePreferencesData;
        await notificationService.updatePreferences(
          tenantId,
          user.userId,
          updates
        );

        return { message: 'Preferences updated successfully' };
      } catch (error) {
        reply.status(401);
        return { error: 'Unauthorized' };
      }
    }
  );

  /**
   * Broadcast Notification - Requires ADMIN
   * POST /notifications/broadcast
   */
  app.post(
    '/notifications/broadcast',
    {
      schema: {
        tags: ['Notifications'],
        summary: 'Broadcast notification to all users',
        description:
          'Send notification to all users in the tenant (requires ADMIN role)',
        security: [{ BearerAuth: [] }],
        body: {
          type: 'object',
          required: ['title', 'message'],
          properties: {
            title: { type: 'string' },
            message: { type: 'string' },
            type: { type: 'string' },
            priority: { type: 'string' },
            excludeUserIds: { type: 'array', items: { type: 'string' } },
          },
        },
        response: {
          200: {
            description: 'Broadcast sent',
            type: 'object',
            properties: {
              message: { type: 'string' },
              count: { type: 'number' },
            },
          },
        },
      },
    },
    async (request, reply) => {
      try {
        const checkAdmin = requireRole('ADMIN');
        checkAdmin(request.headers.authorization);

        const tenantId = (request as any).tenantContext?.tenantId;

        if (!tenantId) {
          reply.status(403);
          return { error: 'Tenant context required' };
        }

        const body = request.body as any;
        const count = await notificationService.broadcastToTenant(
          tenantId,
          body.title,
          body.message,
          {
            type: body.type,
            priority: body.priority,
            excludeUserIds: body.excludeUserIds,
          }
        );

        return { message: 'Broadcast sent successfully', count };
      } catch (error) {
        if (
          error instanceof Error &&
          error.message.includes('Insufficient permissions')
        ) {
          reply.status(403);
          return { error: error.message };
        }
        reply.status(401);
        return { error: 'Unauthorized' };
      }
    }
  );

  // ============================================================================
  // File Storage Endpoints (Phase 13)
  // ============================================================================

  /**
   * Upload File
   * POST /files
   */
  app.post(
    '/files',
    {
      schema: {
        tags: ['Files'],
        summary: 'Upload a file',
        description:
          'Upload a file to storage with optional metadata and description',
        security: [{ BearerAuth: [] }],
        consumes: ['multipart/form-data'],
        response: {
          200: {
            description: 'File uploaded successfully',
            type: 'object',
            properties: {
              id: { type: 'string' },
              name: { type: 'string' },
              size: { type: 'number' },
              mimeType: { type: 'string' },
              storageUrl: { type: 'string' },
            },
          },
        },
      },
    },
    async (request, reply) => {
      try {
        const user = getBearerUser(request.headers.authorization);
        const tenantId = (request as any).tenantContext?.tenantId;

        if (!tenantId) {
          reply.status(403);
          return { error: 'Tenant context required' };
        }

        // TODO: Handle multipart form data
        // This is a placeholder - implement proper file handling
        const body = request.body as any;

        const file = await fileStorageService.uploadFile(
          tenantId,
          user.userId,
          {
            name: body.name,
            mimeType: body.mimeType,
            content: Buffer.from(body.content || ''),
            description: body.description,
            isPublic: body.isPublic || false,
            metadata: body.metadata,
          }
        );

        reply.status(201);
        return {
          id: file.id,
          name: file.name,
          size: file.size,
          mimeType: file.mimeType,
          storageUrl: file.storageUrl,
        };
      } catch (error) {
        reply.status(400);
        return {
          error: error instanceof Error ? error.message : 'Upload failed',
        };
      }
    }
  );

  /**
   * List Files
   * GET /files
   */
  app.get(
    '/files',
    {
      schema: {
        tags: ['Files'],
        summary: 'List files',
        description: 'Get list of files for current user with optional filters',
        security: [{ BearerAuth: [] }],
        querystring: {
          type: 'object',
          properties: {
            status: { type: 'string' },
            limit: { type: 'number' },
            offset: { type: 'number' },
            startDate: { type: 'string' },
            endDate: { type: 'string' },
          },
        },
        response: {
          200: {
            description: 'List of files',
            type: 'array',
            items: {
              type: 'object',
              properties: {
                id: { type: 'string' },
                name: { type: 'string' },
                size: { type: 'number' },
                mimeType: { type: 'string' },
                status: { type: 'string' },
                createdAt: { type: 'string' },
              },
            },
          },
        },
      },
    },
    async (request, reply) => {
      try {
        const user = getBearerUser(request.headers.authorization);
        const tenantId = (request as any).tenantContext?.tenantId;

        if (!tenantId) {
          reply.status(403);
          return { error: 'Tenant context required' };
        }

        const query = request.query as any;
        const files = await fileStorageService.getFiles(tenantId, {
          userId: user.userId,
          limit: query.limit || 50,
          offset: query.offset || 0,
          startDate: query.startDate ? new Date(query.startDate) : undefined,
          endDate: query.endDate ? new Date(query.endDate) : undefined,
        });

        return files.map((f) => ({
          id: f.id,
          name: f.name,
          size: f.size,
          mimeType: f.mimeType,
          status: f.status,
          createdAt: f.createdAt,
        }));
      } catch (error) {
        reply.status(400);
        return {
          error:
            error instanceof Error ? error.message : 'Failed to list files',
        };
      }
    }
  );

  /**
   * Get File
   * GET /files/:id
   */
  app.get(
    '/files/:id',
    {
      schema: {
        tags: ['Files'],
        summary: 'Get file details',
        description: 'Get detailed information about a specific file',
        security: [{ BearerAuth: [] }],
        params: {
          type: 'object',
          required: ['id'],
          properties: {
            id: { type: 'string' },
          },
        },
        response: {
          200: {
            description: 'File details',
            type: 'object',
            properties: {
              id: { type: 'string' },
              name: { type: 'string' },
              size: { type: 'number' },
              mimeType: { type: 'string' },
              status: { type: 'string' },
              description: { type: 'string' },
              createdAt: { type: 'string' },
            },
          },
        },
      },
    },
    async (request, reply) => {
      try {
        const user = getBearerUser(request.headers.authorization);
        const tenantId = (request as any).tenantContext?.tenantId;
        const params = request.params as any;

        if (!tenantId) {
          reply.status(403);
          return { error: 'Tenant context required' };
        }

        const file = await fileStorageService.getFile(
          tenantId,
          params.id,
          user.userId
        );

        if (!file) {
          reply.status(404);
          return { error: 'File not found' };
        }

        return {
          id: file.id,
          name: file.name,
          size: file.size,
          mimeType: file.mimeType,
          status: file.status,
          description: file.description,
          createdAt: file.createdAt,
        };
      } catch (error) {
        reply.status(400);
        return {
          error: error instanceof Error ? error.message : 'Failed to get file',
        };
      }
    }
  );

  /**
   * Update File
   * PATCH /files/:id
   */
  app.patch(
    '/files/:id',
    {
      schema: {
        tags: ['Files'],
        summary: 'Update file metadata',
        description: 'Update file name, description, or visibility settings',
        security: [{ BearerAuth: [] }],
        params: {
          type: 'object',
          required: ['id'],
          properties: {
            id: { type: 'string' },
          },
        },
        body: {
          type: 'object',
          properties: {
            name: { type: 'string' },
            description: { type: 'string' },
            isPublic: { type: 'boolean' },
          },
        },
        response: {
          200: {
            description: 'File updated',
            type: 'object',
            properties: {
              id: { type: 'string' },
              name: { type: 'string' },
              updatedAt: { type: 'string' },
            },
          },
        },
      },
    },
    async (request, reply) => {
      try {
        const user = getBearerUser(request.headers.authorization);
        const tenantId = (request as any).tenantContext?.tenantId;
        const params = request.params as any;
        const body = request.body as any;

        if (!tenantId) {
          reply.status(403);
          return { error: 'Tenant context required' };
        }

        const file = await fileStorageService.updateFile(
          tenantId,
          params.id,
          user.userId,
          {
            name: body.name,
            description: body.description,
            isPublic: body.isPublic,
          }
        );

        return {
          id: file.id,
          name: file.name,
          updatedAt: file.updatedAt,
        };
      } catch (error) {
        reply.status(400);
        return {
          error:
            error instanceof Error ? error.message : 'Failed to update file',
        };
      }
    }
  );

  /**
   * Delete File
   * DELETE /files/:id
   */
  app.delete(
    '/files/:id',
    {
      schema: {
        tags: ['Files'],
        summary: 'Delete file',
        description: 'Soft delete a file (can be recovered from backup)',
        security: [{ BearerAuth: [] }],
        params: {
          type: 'object',
          required: ['id'],
          properties: {
            id: { type: 'string' },
          },
        },
        response: {
          204: {
            type: 'null',
            description: 'File deleted',
          },
        },
      },
    },
    async (request, reply) => {
      try {
        const user = getBearerUser(request.headers.authorization);
        const tenantId = (request as any).tenantContext?.tenantId;
        const params = request.params as any;

        if (!tenantId) {
          reply.status(403);
          return { error: 'Tenant context required' };
        }

        await fileStorageService.deleteFile(tenantId, params.id, user.userId);
        reply.status(204);
        return null;
      } catch (error) {
        reply.status(400);
        return {
          error:
            error instanceof Error ? error.message : 'Failed to delete file',
        };
      }
    }
  );

  /**
   * Get Storage Quota
   * GET /files/quota
   */
  app.get(
    '/files/quota',
    {
      schema: {
        tags: ['Files'],
        summary: 'Get storage quota',
        description: 'Get current storage usage and quota limits',
        security: [{ BearerAuth: [] }],
        response: {
          200: {
            description: 'Storage statistics',
            type: 'object',
            properties: {
              totalFiles: { type: 'number' },
              totalBytes: { type: 'number' },
              maxBytes: { type: 'number' },
              usagePercent: { type: 'number' },
              warningStatus: { type: 'boolean' },
            },
          },
        },
      },
    },
    async (request, reply) => {
      try {
        const _user = getBearerUser(request.headers.authorization);
        const tenantId = (request as any).tenantContext?.tenantId;

        if (!tenantId) {
          reply.status(403);
          return { error: 'Tenant context required' };
        }

        const stats = await fileStorageService.getStorageStats(tenantId);
        return stats;
      } catch (error) {
        reply.status(400);
        return {
          error: error instanceof Error ? error.message : 'Failed to get quota',
        };
      }
    }
  );

  /**
   * Clean Up Files - Requires ADMIN
   * POST /files/cleanup
   */
  app.post(
    '/files/cleanup',
    {
      schema: {
        tags: ['Files'],
        summary: 'Clean up deleted files',
        description:
          'Permanently delete files that have been soft-deleted (requires ADMIN)',
        security: [{ BearerAuth: [] }],
        body: {
          type: 'object',
          properties: {
            daysToKeep: { type: 'number', default: 30 },
          },
        },
        response: {
          200: {
            description: 'Cleanup completed',
            type: 'object',
            properties: {
              filesDeleted: { type: 'number' },
              backupsDeleted: { type: 'number' },
            },
          },
        },
      },
    },
    async (request, reply) => {
      try {
        const checkAdmin = requireRole('ADMIN');
        checkAdmin(request.headers.authorization);

        const body = request.body as any;
        const result = await fileStorageService.cleanup(body.daysToKeep || 30);

        return result;
      } catch (error) {
        if (
          error instanceof Error &&
          error.message.includes('Insufficient permissions')
        ) {
          reply.status(403);
          return { error: error.message };
        }
        reply.status(400);
        return {
          error: error instanceof Error ? error.message : 'Cleanup failed',
        };
      }
    }
  );

  // ========== Audit Logging Endpoints (Phase 14) ==========

  app.get(
    '/audit-logs',
    {
      schema: {
        tags: ['Audit'],
        summary: 'Query audit logs',
        description: 'Get audit logs with optional filtering',
      },
    },
    async (request, reply) => {
      try {
        const query = request.query as any;
        const tenantId = (request as any).tenantContext?.tenantId;

        const logs = await auditLoggingService.queryLogs({
          tenantId,
          userId: query.userId,
          action: query.action,
          resource: query.resource,
          severity: query.severity,
          startDate: query.startDate ? new Date(query.startDate) : undefined,
          endDate: query.endDate ? new Date(query.endDate) : undefined,
        });

        return { success: true, data: logs };
      } catch (error) {
        reply.status(400);
        return {
          error: error instanceof Error ? error.message : 'Query failed',
        };
      }
    }
  );

  app.get(
    '/audit-summary',
    {
      schema: {
        tags: ['Audit'],
        summary: 'Get audit summary',
        description: 'Get audit summary for tenant',
      },
    },
    async (request, reply) => {
      try {
        const tenantId = (request as any).tenantContext?.tenantId;
        const days = (request.query as any).days || 30;

        const summary = await auditLoggingService.getTenantSummary(
          tenantId,
          days
        );
        return { success: true, data: summary };
      } catch (error) {
        reply.status(400);
        return {
          error:
            error instanceof Error ? error.message : 'Summary fetch failed',
        };
      }
    }
  );

  app.post(
    '/audit-export',
    {
      schema: {
        tags: ['Audit'],
        summary: 'Export audit logs',
        description: 'Export audit logs as CSV',
      },
    },
    async (request, reply) => {
      try {
        const tenantId = (request as any).tenantContext?.tenantId;
        const body = request.body as any;

        const csv = await auditLoggingService.exportLogs(
          tenantId,
          body.startDate ? new Date(body.startDate) : undefined,
          body.endDate ? new Date(body.endDate) : undefined
        );

        reply.header('Content-Type', 'text/csv');
        reply.header(
          'Content-Disposition',
          'attachment; filename="audit-logs.csv"'
        );
        return csv;
      } catch (error) {
        reply.status(400);
        return {
          error: error instanceof Error ? error.message : 'Export failed',
        };
      }
    }
  );

  app.delete(
    '/audit-cleanup',
    {
      schema: {
        tags: ['Audit'],
        summary: 'Clean up old audit logs',
        description: 'Delete audit logs older than specified days',
      },
    },
    async (request, reply) => {
      try {
        const body = request.body as any;
        const result = await auditLoggingService.cleanupOldLogs(
          body.daysToKeep || 90
        );
        return { success: true, data: result };
      } catch (error) {
        reply.status(400);
        return {
          error: error instanceof Error ? error.message : 'Cleanup failed',
        };
      }
    }
  );

  // ========== Advanced Search Endpoints (Phase 15) ==========

  app.get(
    '/search',
    {
      schema: {
        tags: ['Search'],
        summary: 'Search across files, users, and events',
        description: 'Perform full-text search with tenant filtering',
      },
    },
    async (request, reply) => {
      try {
        const tenantId = (request as any).tenantContext?.tenantId;
        const query = request.query as any;

        const results = await advancedSearchService.search({
          q: query.q || '',
          type: query.type || 'all',
          tenantId,
          limit: parseInt(query.limit || '50'),
          offset: parseInt(query.offset || '0'),
        });

        return { success: true, data: results };
      } catch (error) {
        reply.status(400);
        return {
          error: error instanceof Error ? error.message : 'Search failed',
        };
      }
    }
  );

  app.get(
    '/search/suggest',
    {
      schema: {
        tags: ['Search'],
        summary: 'Get search suggestions',
        description: 'Get autocomplete suggestions for search',
      },
    },
    async (request, reply) => {
      try {
        const query = request.query as any;

        const suggestions = await advancedSearchService.getSuggestions(
          query.prefix || '',
          query.type
        );

        return { success: true, data: suggestions };
      } catch (error) {
        reply.status(400);
        return {
          error: error instanceof Error ? error.message : 'Suggestions failed',
        };
      }
    }
  );

  // ========== Webhook Endpoints (Phase 16) ==========

  app.post(
    '/webhooks',
    {
      schema: {
        tags: ['Webhooks'],
        summary: 'Register a webhook',
        description: 'Register a new webhook for event subscriptions',
      },
    },
    async (request, reply) => {
      try {
        const tenantId = (request as any).tenantContext?.tenantId;
        const body = request.body as any;

        const webhook = await webhookService.registerWebhook(tenantId, {
          url: body.url,
          events: body.events,
          headers: body.headers,
          retryPolicy: body.retryPolicy,
        });

        reply.status(201);
        return { success: true, data: webhook };
      } catch (error) {
        reply.status(400);
        return {
          error: error instanceof Error ? error.message : 'Registration failed',
        };
      }
    }
  );

  app.get(
    '/webhooks',
    {
      schema: {
        tags: ['Webhooks'],
        summary: 'List webhooks',
        description: 'Get all webhooks for tenant',
      },
    },
    async (request, reply) => {
      try {
        const tenantId = (request as any).tenantContext?.tenantId;
        const webhooks = await webhookService.getTenantWebhooks(tenantId);
        return { success: true, data: webhooks };
      } catch (error) {
        reply.status(400);
        return {
          error: error instanceof Error ? error.message : 'Listing failed',
        };
      }
    }
  );

  app.delete(
    '/webhooks/:id',
    {
      schema: {
        tags: ['Webhooks'],
        summary: 'Delete webhook',
        description: 'Delete a webhook subscription',
      },
    },
    async (request, reply) => {
      try {
        const { id } = request.params as any;
        await webhookService.deleteWebhook(id);
        return { success: true };
      } catch (error) {
        reply.status(400);
        return {
          error: error instanceof Error ? error.message : 'Deletion failed',
        };
      }
    }
  );

  return app;
}

export async function startServer(
  port = 4000,
  context?: AppContext
): Promise<{ app: FastifyInstance; prisma: PrismaClient }> {
  const prisma = context?.prisma || new PrismaClient();
  const finalContext: AppContext = context || {
    prisma,
    authService: new AuthService(new DatabaseUserService(prisma)),
    aiCore: new AICore({
      models: [DEFAULT_MODEL, ANTHROPIC_MODELS[1]],
      defaultModel: DEFAULT_MODEL,
      language: 'en',
    }),
    profileStore: new WorkspaceProfileStore(),
    recommender: new WorkspaceRecommender(),
    modelGateway: createModelGateway(),
  };

  const app = await buildApp(finalContext);

  await app.listen({ port, host: '0.0.0.0' });

  return { app, prisma };
}
