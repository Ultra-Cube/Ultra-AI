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

export { DesktopBridgeServer, type BridgeOptions } from './server';
export {
  createZeroAIBridge,
  type ZeroAIBridge,
  type ZeroAIBridgeOptions,
  type ZeroAIExecutionTrail,
} from './zeroai';
export {
  eventNotification,
  METHOD_NOT_FOUND,
  INVALID_PARAMS,
  INTERNAL_ERROR,
  type JsonRpcRequest,
  type JsonRpcResponse,
  type JsonRpcNotification,
} from './protocol';

import { DesktopBridgeServer, type BridgeOptions } from './server';

// 19477 matches the core-api client default (edge-bridge-client.ts DESKTOP_BRIDGE_URL)
// and the port matrix; the old 9477 default left the dashboard "bridge offline".
const DEFAULT_PORT = Number(process.env.DESKTOP_BRIDGE_PORT ?? 19477);
const DEFAULT_HOST = process.env.DESKTOP_BRIDGE_HOST ?? '127.0.0.1';

export async function startBridge(
  options: Partial<BridgeOptions> = {}
): Promise<DesktopBridgeServer> {
  const server = new DesktopBridgeServer({
    port: options.port ?? DEFAULT_PORT,
    host: options.host ?? DEFAULT_HOST,
    config: options.config,
    zeroai: options.zeroai,
  });
  await server.start();
  return server;
}

// CLI entry: `node dist/index.js` starts the bridge on env-configured port.
if (require.main === module) {
  void startBridge().then((server) => {
    // eslint-disable-next-line no-console
    console.log(
      `desktop-bridge listening on ws://${DEFAULT_HOST}:${DEFAULT_PORT}`
    );
    const shutdown = () => void server.stop().then(() => process.exit(0));
    process.on('SIGINT', shutdown);
    process.on('SIGTERM', shutdown);
  });
}
