// ╔══════════════════════════════════════════════════════════════════════════╗
// ║ Agent-teams registry — jest config (mirrors platform/services/* pattern) ║
// ╚══════════════════════════════════════════════════════════════════════════╝
module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  roots: ['<rootDir>/src'],
};
