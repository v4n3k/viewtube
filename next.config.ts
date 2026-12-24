import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
	reactCompiler: true,
	images: {
		localPatterns: [{ pathname: '/media/*/*', search: '' }],
		minimumCacheTTL: 0,
	},
	...(process.env.VIEWTUBE_E2E === '1'
		? {
				distDir: '.next-e2e',
				typescript: { tsconfigPath: 'tsconfig.e2e.json' },
			}
		: {}),
	turbopack: { root: process.cwd() },
};

export default nextConfig;
