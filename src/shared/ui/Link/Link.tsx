import clsx from 'clsx';
import NextLink from 'next/link';
import type { ComponentProps } from 'react';
import styles from './Link.module.css';

interface LinkProps extends ComponentProps<typeof NextLink> {
	variant?: 'background' | 'text' | 'unstyled';
	active?: boolean;
}

export const Link = ({
	className,
	children,
	variant = 'background',
	active = false,
	...props
}: LinkProps) => {
	return (
		<NextLink
			className={clsx(
				variant !== 'unstyled' && [
					styles.link,
					styles[variant],
					active && styles.active,
				],
				className,
			)}
			{...props}
		>
			{children}
		</NextLink>
	);
};
