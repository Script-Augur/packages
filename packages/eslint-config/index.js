// @ts-check

import eslintCommentsPlugin from '@eslint-community/eslint-plugin-eslint-comments'
import moduleOrderingPlugin from '@script-augur/eslint-plugin-module-ordering'
import reactConventionsPlugin from '@script-augur/eslint-plugin-react-conventions'
import tailwindPlugin from 'eslint-plugin-better-tailwindcss'

/**
 * @param {{
 *   tanstackConfig?: import('eslint').Linter.Config[]
 *   convexConfigs?: import('eslint').Linter.Config[]
 *   reactPlugin?: import('eslint').ESLint.Plugin
 *   aliasPattern?: string
 *   ignores?: string[]
 *   tailwind?: { entryPoint: string }
 * }} [options]
 * @returns {import('eslint').Linter.Config[]}
 */
export function createScriptAugurEslintConfig(options = {}) {
  const {
    tanstackConfig = [],
    convexConfigs = [],
    reactPlugin,
    aliasPattern = '~/**',
    tailwind,
    ignores = [
      '.output/**',
      '.storybook/**',
      '.tanstack/**',
      '.turbo/**',
      'convex/_generated/**',
      'storybook-static/**',
      'dist/**',
      'node_modules/**',
    ],
  } = options

  /** @type {import('eslint').Linter.Config[]} */
  const configs = [
    {
      ignores,
    },
  ]

  if (reactPlugin) {
    configs.push({
      files: ['**/*.{jsx,tsx}'],
      plugins: {
        react: reactPlugin,
      },
      rules: {
        'react/jsx-newline': ['error', { prevent: false }],
      },
    })
  }

  configs.push(...tanstackConfig, ...convexConfigs, {
    files: ['**/*.{js,jsx,ts,tsx}'],
    plugins: {
      'module-ordering': moduleOrderingPlugin,
    },
    rules: {
      'module-ordering/module-ordering': 'warn',
      // Packages → alias → relative, with blank lines between groups.
      // Import sorting lives in ESLint (not Prettier) to avoid format/fix fights.
      'import/order': [
        'error',
        {
          groups: [
            'builtin',
            'external',
            'internal',
            'parent',
            'sibling',
            'index',
            'object',
            'type',
          ],
          pathGroups: [
            {
              pattern: aliasPattern,
              group: 'internal',
              position: 'after',
            },
          ],
          pathGroupsExcludedImportTypes: ['builtin'],
          'newlines-between': 'always',
          alphabetize: {
            order: 'asc',
            caseInsensitive: true,
          },
        },
      ],
    },
  })

  // Last, so presets passed in can't turn these off.
  configs.push({
    files: ['**/*.{js,jsx,ts,tsx}'],
    plugins: {
      'eslint-comments': eslintCommentsPlugin,
      'react-conventions': reactConventionsPlugin,
    },
    rules: {
      // An exception to a rule says why: `eslint-disable-next-line <rule> -- <reason>`.
      'eslint-comments/require-description': [
        'error',
        {
          ignore: [
            'eslint',
            'eslint-enable',
            'eslint-env',
            'exported',
            'global',
            'globals',
          ],
        },
      ],
      'react-conventions/max-state': 'error',
      'react-conventions/no-inline-handler-logic': 'error',
      'react-conventions/no-jsx-map': 'error',
      'react-conventions/no-object-state': 'error',
      'react-conventions/no-use-effect': 'error',
      'react-conventions/prefer-switch-on': 'error',
      'react-conventions/state-setter-name': 'error',
    },
  })

  if (tailwind) {
    configs.push({
      files: ['**/*.{js,jsx,ts,tsx}'],
      plugins: {
        'better-tailwindcss': tailwindPlugin,
      },
      settings: {
        'better-tailwindcss': { entryPoint: tailwind.entryPoint },
      },
      rules: {
        'react-conventions/no-detached-class-names': 'error',
        // Each custom class is a prompt to check whether Tailwind already covers it.
        'better-tailwindcss/no-unknown-classes': 'warn',
      },
    })
  }

  return configs
}

export default createScriptAugurEslintConfig
