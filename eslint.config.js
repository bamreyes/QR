// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

module.exports = defineConfig([
  expoConfig,
  {
    ignores: ['dist/*'],
  },
  {
    files: ['src/domain/**/*.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: [
            {
              name: 'react',
              message: 'Domain layer must remain pure and cannot import React.',
            },
            {
              name: 'react-native',
              message: 'Domain layer must remain pure and cannot import React Native.',
            },
            {
              name: 'drizzle-orm',
              message: 'Domain layer must remain pure and cannot import Drizzle ORM.',
            },
          ],
          patterns: [
            {
              group: [
                'expo',
                'expo-*',
                'expo-*/*',
                'drizzle-orm/*',
                '@/infrastructure/*',
                '@/features/*',
                '@/app/*',
              ],
              message:
                'Domain layer must have ZERO imports from Expo, Drizzle, Infrastructure, Features, or App.',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['src/app/**/*.tsx', 'src/features/**/views/**/*.tsx'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: [
            {
              name: 'drizzle-orm',
              message: 'Views cannot import Drizzle ORM directly. Route through a ViewModel.',
            },
            {
              name: 'expo-sqlite',
              message: 'Views cannot import expo-sqlite directly. Route through a ViewModel.',
            },
            {
              name: 'expo-media-library',
              message:
                'Views cannot import expo-media-library directly. Route through a ViewModel.',
            },
            {
              name: 'expo-brightness',
              message: 'Views cannot import expo-brightness directly. Route through a ViewModel.',
            },
            {
              name: 'expo-intent-launcher',
              message:
                'Views cannot import expo-intent-launcher directly. Route through a ViewModel.',
            },
          ],
          patterns: [
            {
              group: ['drizzle-orm/*', '@/infrastructure/*'],
              message:
                'Views cannot import Drizzle or src/infrastructure/* directly. Route through a ViewModel.',
            },
          ],
        },
      ],
    },
  },
]);
