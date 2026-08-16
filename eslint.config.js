const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

module.exports = defineConfig([
  expoConfig,
  {
    ignores: [
      'dist/*',
      'drizzle/*',
      // Componentes do gluestack-ui são copy-paste da biblioteca; trocá-los por
      // `npx gluestack-ui add` tem que continuar sendo indolor.
      'components/ui/*',
    ],
  },
]);
