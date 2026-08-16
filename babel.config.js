module.exports = function (api) {
  api.cache(true);

  return {
    presets: ['babel-preset-expo'],
    plugins: [
      // As migrations do Drizzle chegam como .sql; o plugin embute o conteúdo no bundle.
      ['inline-import', { extensions: ['.sql'] }],
      [
        'module-resolver',
        {
          root: ['./'],
          alias: {
            '@': './src',
            '@ui': './components/ui',
          },
        },
      ],
      // NativeWind v5 não usa 'nativewind/babel' — o processamento é via PostCSS.
      'react-native-worklets/plugin',
    ],
  };
};
