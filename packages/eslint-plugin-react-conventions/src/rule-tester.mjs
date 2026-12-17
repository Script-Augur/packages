import { RuleTester } from 'eslint'
import tseslint from 'typescript-eslint'

/** RuleTester that parses TSX. */
export const ruleTester = new RuleTester({
  languageOptions: {
    parser: tseslint.parser,
    parserOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      ecmaFeatures: { jsx: true },
    },
  },
})
