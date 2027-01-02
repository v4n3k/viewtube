import clsx from 'clsx';
import type { ComponentProps } from 'react';
import styles from './Divider.module.css';

interface DividerProps extends ComponentProps<'hr'> {
	marginBlock?: 'none' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl' | '4xl';
}

export const Divider = ({
	className,
	marginBlock = 'md',
	style,
	...props
}: DividerProps) => (
	<hr
		{...props}
		className={clsx(styles.divider, className)}
		style={{
			marginBlock: marginBlock === 'none' ? 0 : `var(--spacing-${marginBlock})`,
			...style,
		}}
	/>
);
