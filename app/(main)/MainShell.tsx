'use client';

import { AmbientLayerContext } from '@/entities/video/ui/VideoPlayer/AmbientLayerContext';
import { ScrollRestoration } from '@/shared/ui/ScrollRestoration';
import { Header } from '@/widgets/Header';
import { Sidebar, useSidebar } from '@/widgets/Sidebar';
import { useState, ViewTransition } from 'react';
import styles from './layout.module.css';

const MainShell = ({ children }: Readonly<{ children: React.ReactNode }>) => {
	const sidebar = useSidebar();
	const [ambientLayer, setAmbientLayer] = useState<HTMLDivElement | null>(null);
	const [container, setContainer] = useState<HTMLDivElement | null>(null);

	return (
		<div className={styles.layout}>
			<div ref={setAmbientLayer} className={styles.ambientLayer} aria-hidden />
			<Header
				isSidebarExpanded={sidebar.isExpanded}
				onToggleSidebar={sidebar.toggle}
			/>
			<div className={styles.container} ref={setContainer}>
				<ViewTransition
					name='sidebar'
					default='none'
					update={{ sidebar: 'auto', default: 'none' }}
				>
					<Sidebar isExpanded={sidebar.isExpanded} />
				</ViewTransition>
				<ViewTransition
					name='sidebar-content'
					default='none'
					update={{ 'sidebar-resize': 'auto', default: 'none' }}
				>
					<ScrollRestoration className={styles.mainScroll}>
						<main className={styles.main}>
							<AmbientLayerContext value={{ layer: ambientLayer, container }}>
								{children}
							</AmbientLayerContext>
						</main>
					</ScrollRestoration>
				</ViewTransition>
			</div>
		</div>
	);
};

export default MainShell;
