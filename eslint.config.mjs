import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTypescript from 'eslint-config-next/typescript';
const layers = ['shared', 'entities', 'features', 'widgets', 'pages', 'app'];
const boundaries = layers.slice(0, -1).map((layer, index) => ({
	files: ['src/' + layer + '/**/*.{ts,tsx}'],
	rules: {
		'no-restricted-imports': [
			'error',
			{
				patterns: layers.slice(index + 1).map(higher => ({
					group: [
						'@/' + higher + '/**',
						'**/../' + higher + '/**',
						'src/' + higher + '/**',
					],
					message: 'Import from a lower layer.',
				})),
			},
		],
	},
}));
export default defineConfig([
	...nextVitals,
	...nextTypescript,
	...boundaries,
	{
		files: ['{app,src}/**/*.{ts,tsx}'],
		rules: {
			'padding-line-between-statements': [
				'error',
				{ blankLine: 'always', prev: 'directive', next: '*' },
			],
			'no-restricted-syntax': [
				'error',
				{
					selector:
						"Program:not(:has(> ExpressionStatement[directive='use client'])) CallExpression[callee.name=/^use[A-Z]/]",
					message: "Mark modules calling hooks with 'use client'.",
				},
			],
		},
	},
	globalIgnores([
		'.next/**',
		'.next-e2e/**',
		'out/**',
		'coverage/**',
		'test-results/**',
		'next-env.d.ts',
	]),
]);
