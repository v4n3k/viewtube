import { defineConfig } from '@playwright/test';
export default defineConfig({
	testDir: 'tests',
	testMatch: '**/*.spec.ts',
	workers: 1,
	timeout: 60000,
	use: {
		baseURL: 'http://127.0.0.1:3317',
		channel: process.env.CHROME_CHANNEL,
		trace: 'retain-on-failure',
	},
	webServer: [
		{ command: 'node tests/session-server.mjs', port: 4327 },
		{
			command:
				'npm run build && npm run start -- --hostname 127.0.0.1 --port 3317',
			url: 'http://127.0.0.1:3317/auth/sign-in',
			env: {
				NEXT_PUBLIC_API_URL: 'http://127.0.0.1:4327/api',
				NEXT_TELEMETRY_DISABLED: '1',
				VIEWTUBE_E2E: '1',
			},
			timeout: 120000,
		},
	],
});
