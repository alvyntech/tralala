const { getDefaultConfig } = require('expo/metro-config');
const { withNativewind } = require('nativewind/metro');

const config = getDefaultConfig(__dirname);

// react-native-svg pede Buffer em algumas rotas de código.
config.resolver.extraNodeModules = {
  ...config.resolver.extraNodeModules,
  buffer: require.resolve('buffer'),
};

// As migrations do Drizzle são arquivos .sql importados pelo bundle.
config.resolver.sourceExts = [...config.resolver.sourceExts, 'sql'];

module.exports = withNativewind(config, { inlineRem: 16 });
