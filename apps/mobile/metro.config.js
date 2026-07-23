// Standard Expo monorepo Metro config — without this, Metro only looks in apps/mobile/node_modules
// and can't resolve @wei/contracts or @wei/ui (hoisted to the workspace root by npm workspaces).
const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');

const projectRoot = __dirname;
const workspaceRoot = path.resolve(projectRoot, '../..');

const config = getDefaultConfig(projectRoot);

config.watchFolders = [workspaceRoot];
config.resolver.nodeModulesPaths = [
  path.resolve(projectRoot, 'node_modules'),
  path.resolve(workspaceRoot, 'node_modules'),
];
// Without this, Metro can walk up past the workspace root's node_modules and pick up a
// differently-hoisted copy of a package than what's actually linked for this app.
config.resolver.disableHierarchicalLookup = true;
// @wei/ui's "./native" subpath export relies on package.json "exports" resolution,
// which Metro 0.81 has behind this flag.
config.resolver.unstable_enablePackageExports = true;

module.exports = config;
