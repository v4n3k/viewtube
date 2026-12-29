'use client';

import { returnFromVideo } from '@/entities/video/lib/transitions';
import { Link, Show } from '@/shared/ui';
import { usePathname } from 'next/navigation';
import { ReactNode } from 'react';
import { IconType } from 'react-icons';
import styles from './SidebarLink.module.css';

interface SidebarLinkProps {
	href: string;
	Icon?: IconType;
	iconPosition?: 'left' | 'right';
	children: ReactNode;
}

export const SidebarLink = ({
	href,
	Icon,
	iconPosition = 'left',
	children,
}: SidebarLinkProps) => {
	const pathname = usePathname();

	return (
		<li>
			<Link
				className={styles.sidebarLink}
				href={href}
				transitionTypes={returnFromVideo(pathname)}
				aria-label={typeof children === 'string' ? children : undefined}
				active={href === pathname}
			>
				<Show when={iconPosition === 'left' && Icon}>
					{Icon => <Icon size={24} />}
				</Show>

				<span className={styles.linkText}>{children}</span>

				<Show when={iconPosition === 'right' && Icon}>
					{Icon => <Icon size={24} />}
				</Show>
			</Link>
		</li>
	);
};
