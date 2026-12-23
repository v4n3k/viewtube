import { readdirSync } from 'node:fs';
import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTypescript from 'eslint-config-next/typescript';
const layers = ['shared', 'entities', 'features', 'widgets', 'pages', 'app'];
// Resolve relative imports and aliases alike. Comment actions and widgets
// live one level deeper because their parent directories are slice groups.
const sliceZones = [
	'src/entities',
	'src/features',
	'src/features/comment',
	'src/widgets',
	'src/widgets/comment',
	'src/pages',
].flatMap(from =>
	readdirSync(new URL('./' + from, import.meta.url), { withFileTypes: true })
		.filter(entry => entry.isDirectory())
		.map(({ name }) => ({
			target: from + '/' + name,
			from,
			except: [name],
			message: 'Compose independent slices in a higher layer.',
		})),
);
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
		files: ['src/{entities,features,widgets,pages}/**/*.{ts,tsx}'],
		rules: {
			'import/no-restricted-paths': ['error', { zones: sliceZones }],
		},
	},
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
