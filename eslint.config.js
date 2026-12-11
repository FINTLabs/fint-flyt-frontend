import tsPlugin from '@typescript-eslint/eslint-plugin';
import tsParser from '@typescript-eslint/parser';
import reactHooksPlugin from 'eslint-plugin-react-hooks';
import simpleImportSort from 'eslint-plugin-simple-import-sort';

export default [
    {
        files: ['**/*.{ts,tsx,js,jsx}'],

        languageOptions: {
            parser: tsParser,
        },

        plugins: {
            '@typescript-eslint': tsPlugin,
            'react-hooks': reactHooksPlugin,
            'simple-import-sort': simpleImportSort,
        },

        rules: {
            ...tsPlugin.configs.recommended.rules,
            // ...reactHooksPlugin.configs.recommended.rules,
            'react-hooks/rules-of-hooks': 'error',
            'react-hooks/exhaustive-deps': 'warn',
            '@typescript-eslint/no-explicit-any': 'warn',

            'no-restricted-imports': [
                'error',
                {
                    paths: [
                        {
                            name: '@navikt/aksel-icons',
                            message: 'Importer ikoner fra src/shared/components/icons.',
                        },
                    ],
                },
            ],
            'simple-import-sort/imports': 'warn',
            'simple-import-sort/exports': 'warn',
        },
    },
    {
        files: ['src/shared/components/icons/**/*'],
        rules: {
            'no-restricted-imports': 'off',
        },
    },
];
