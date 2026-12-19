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

'use strict';

/**
 * ControllerManager: thin registry over the four DCS controllers
 * (distribution, environment, infrastructure, platform).
 * The previous 1000-line version depended on modules that were never part of this
 * directory and was removed on 2026-12-10; nothing in the repo used it.
 */

const EventEmitter = require('events');
const { resolveRepoRoot } = require('./lib/repo-root');
const DistributionController = require('./controllers/distribution-controller');
const EnvironmentsController = require('./controllers/environments-controller');
const InfrastructureController = require('./controllers/infrastructure-controller');
const PlatformController = require('./controllers/platform-controller');

class ControllerManager extends EventEmitter {
  constructor() {
    super();
    this.projectRoot = resolveRepoRoot();
    this.controllers = new Map([
      ['distribution', new DistributionController(this)],
      ['environment', new EnvironmentsController(this)],
      ['infrastructure', new InfrastructureController(this)],
      ['platform', new PlatformController(this)],
    ]);
  }

  getController(name) {
    const c = this.controllers.get(name);
    if (!c) throw new Error(`unknown controller '${name}'`);
    return c;
  }

  async getStatus() {
    const controllers = {};
    for (const [name, c] of this.controllers) {
      try {
        controllers[name] = await c.getStatus();
      } catch (err) {
        controllers[name] = { error: err.message };
      }
    }
    return {
      directory: this.projectRoot,
      timestamp: new Date().toISOString(),
      controllers,
    };
  }

  async healthCheck() {
    const domains = {};
    for (const [name, c] of this.controllers) {
      try {
        domains[name] = await c.healthCheck();
      } catch (err) {
        domains[name] = { healthy: false, error: err.message };
      }
    }
    return {
      system: 'directory-control-systems',
      timestamp: new Date().toISOString(),
      domains,
    };
  }

  async executeControllerCommand(name, method, ...args) {
    const c = this.getController(name);
    if (typeof c[method] !== 'function') {
      throw new Error(`controller '${name}' has no command '${method}'`);
    }
    return c[method](...args);
  }
}

module.exports = ControllerManager;
