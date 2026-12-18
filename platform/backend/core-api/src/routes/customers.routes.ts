// ╔══════════════════════════════════════════════════════════════════════════╗
// ║                                                                          ║
// ║ ██╗   ██╗ ██╗      ███████╗ ██████╗   █████╗                             ║
// ║ ██║   ██║ ██║      ╚══██╔══╝ ██╔══██╗ ██╔══██╗                           ║
// ║ ██║   ██║ ██║         ██║    ██████╔╝ ███████║                           ║
// ║ ╚██╗ ██╔╝ ██║         ██║    ██╔══██║ ██╔══██║                           ║
// ║  ╚████╔╝ ███████╗    ██║    ██║  ██║ ██║  ██║                            ║
// ║   ╚═══╝  ╚══════╝    ╚═╝    ╚═╝  ╚═╝ ╚═╝  ╚═╝                            ║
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
import path from 'node:path';

import type { FastifyPluginAsync } from 'fastify';

import {
  CUSTOMERS_VERSION,
  CustomersStore,
} from '../services/customers/customers-store';

export interface CustomersRoutesOptions {
  dataDir: string;
}

/** GET/PUT /customers: clients and agent teams, stored in <dataDir>/customers.json. */
export const customersRoutes: FastifyPluginAsync<CustomersRoutesOptions> = async (
  app,
  opts
) => {
  const store = new CustomersStore(path.join(opts.dataDir, 'customers.json'));

  app.get('/customers', async () => {
    const doc = store.read();
    return doc
      ? { exists: true, ...doc }
      : {
          exists: false,
          version: CUSTOMERS_VERSION,
          clients: [],
          teams: [],
          updatedAt: null,
        };
  });

  app.put('/customers', async (req, reply) => {
    try {
      const r = store.write(req.body);
      if (!r.doc) return reply.code(400).send({ error: r.error });
      return { exists: true, ...r.doc };
    } catch (err) {
      req.log.error({ err }, 'customers write failed');
      return reply.code(500).send({ error: 'failed to persist customers' });
    }
  });
};
