const path = require('path');
const { getDefaultConfig, mergeConfig } = require('@react-native/metro-config');

/**
 * Metro configuration
 * https://reactnative.dev/docs/metro
 *
 * lucide-react-native: package "exports" + ESM entry can fail to resolve on some Metro
 * versions; the CJS bundle is always present — pin it explicitly.
 *
 * @type {import('@react-native/metro-config').MetroConfig}
 */
const lucideCjs = path.resolve(
  __dirname,
  'node_modules/lucide-react-native/dist/cjs/lucide-react-native.js',
);

const config = {
  resolver: {
    resolveRequest(context, moduleName, platform) {
      if (moduleName === 'lucide-react-native') {
        return { filePath: lucideCjs, type: 'sourceFile' };
      }
      return context.resolveRequest(context, moduleName, platform);
    },
  },
};

module.exports = mergeConfig(getDefaultConfig(__dirname), config);
