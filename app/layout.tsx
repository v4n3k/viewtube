import { Providers } from '@/app/providers';
import type { Metadata } from 'next';
import '@fontsource/roboto/latin-400.css';
import '@fontsource/roboto/latin-500.css';
import '@fontsource/roboto/latin-600.css';
import '@fontsource/roboto/latin-700.css';
import 'src/app/styles/globals.css';
import styles from './layout.module.css';

export const metadata: Metadata = {
	title: 'ViewTube',
	description: 'ViewTube – Video Streaming Platform',
};

export default function RootLayout({
	children,
}: Readonly<{
	children: React.ReactNode;
}>) {
	return (
		<html lang='en' suppressHydrationWarning>
			<head>
				<script
					dangerouslySetInnerHTML={{
						__html:
							"try{const theme=localStorage.getItem('theme');document.documentElement.dataset.theme=theme==='dark'||(theme!=='light'&&matchMedia('(prefers-color-scheme: dark)').matches)?'dark':'light'}catch{}",
					}}
				/>
			</head>
			<body>
				<Providers>
					<div className={styles.appLayout}>{children}</div>
				</Providers>
			</body>
		</html>
	);
}
