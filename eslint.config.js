// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

module.exports = defineConfig([
  expoConfig,
  {
    ignores: ['dist/*'],
  },
  {
    files: ['src/lib/**/*.ts', 'src/types/**/*.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: [
            {
              name: 'react',
              message: 'Pure core (src/lib, src/types) cannot import React.',
            },
            {
              name: 'react-native',
              message: 'Pure core (src/lib, src/types) cannot import React Native.',
            },
            {
              name: 'drizzle-orm',
              message: 'Pure core (src/lib, src/types) cannot import Drizzle ORM.',
            },
          ],
          patterns: [
            {
              group: [
                'expo',
                'expo-*',
                'expo-*/*',
                'drizzle-orm/*',
                '@/db/*',
                '@/services/*',
                '@/features/*',
                '@/app/*',
              ],
              message:
                'Pure core (src/lib, src/types) must have ZERO imports from Expo, Drizzle, DB, Services, Features, or App.',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['src/app/**/*.tsx', 'src/features/**/components/**/*.tsx'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: [
            {
              name: 'drizzle-orm',
              message: 'Screens and UI components cannot import Drizzle ORM directly. Route through a feature hook.',
            },
            {
              name: 'expo-sqlite',
              message: 'Screens and UI components cannot import expo-sqlite directly. Route through a feature hook.',
            },
            {
              name: 'expo-media-library',
              message:
                'Screens and UI components cannot import expo-media-library directly. Route through a feature hook.',
            },
            {
              name: 'expo-brightness',
              message: 'Screens and UI components cannot import expo-brightness directly. Route through a feature hook.',
            },
            {
              name: 'expo-intent-launcher',
              message:
                'Screens and UI components cannot import expo-intent-launcher directly. Route through a feature hook.',
            },
          ],
          patterns: [
            {
              group: ['drizzle-orm/*', '@/db/*', '@/services/*'],
              message:
                'Screens and UI components cannot import Drizzle, src/db/*, or src/services/* directly. Route through a feature hook.',
            },
          ],
        },
      ],
    },
  },
]);
