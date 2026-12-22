'use client';

import { ScrollRestoration } from '@/shared/ui/ScrollRestoration';
import { Header } from '@/widgets/Header';
import { Sidebar } from '@/widgets/Sidebar';
import styles from './layout.module.css';

const MainShell = ({ children }: Readonly<{ children: React.ReactNode }>) => {
	return (
		<div className={styles.layout}>
			<Header />
			<div className={styles.container}>
				<Sidebar />
				<ScrollRestoration className={styles.mainScroll}>
					<main className={styles.main}>{children}</main>
				</ScrollRestoration>
			</div>
		</div>
	);
};

export default MainShell;
