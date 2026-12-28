import js from '@eslint/js'
import jsxA11y from 'eslint-plugin-jsx-a11y'
import reactHooks from 'eslint-plugin-react-hooks'
import globals from 'globals'
import tseslint from 'typescript-eslint'
import { uiFrozen } from './eslint/ui-frozen.js'

export default tseslint.config(
  { ignores: ['dist', 'node_modules'] },
  js.configs.recommended,
  ...tseslint.configs.strict,
  {
    files: ['src/**/*.{ts,tsx}'],
    languageOptions: { globals: globals.browser },
    plugins: { 'react-hooks': reactHooks, 'jsx-a11y': jsxA11y },
    rules: {
      ...reactHooks.configs.recommended.rules,
      ...jsxA11y.flatConfigs.recommended.rules,
      'jsx-a11y/label-has-associated-control': ['error', { controlComponents: ['Select'] }],
    },
  },
  {
    // Fuera de components/ui solo se compone: nada de estilos propios.
    files: ['src/**/*.{ts,tsx}'],
    ignores: ['src/components/ui/**'],
    plugins: { ui: uiFrozen },
    rules: {
      'ui/layout-classes-only': 'error',
      'ui/no-raw-elements': 'error',
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['@/components/ui/*', '**/components/ui/*'],
              message: "Importa desde '@/components/ui'.",
            },
          ],
        },
      ],
    },
  },
)
