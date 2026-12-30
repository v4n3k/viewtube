import clsx from 'clsx';
import styles from './Button.module.css';

export interface ButtonStyleProps {
	background?: 'filled' | 'transparent' | 'outlined';
	variant?: 'primary' | 'secondary' | 'danger' | 'success';
	fullWidth?: boolean;
	size?: 'sm' | 'md' | 'lg';
}

export function getButtonClassName({
	background = 'filled',
	variant = 'primary',
	size = 'md',
	fullWidth,
	disabled,
	className,
}: ButtonStyleProps & { disabled?: boolean; className?: string }) {
	return clsx(
		styles.button,
		styles[background],
		styles[variant],
		styles[size],
		disabled && styles.disabled,
		fullWidth && styles.fullWidth,
		className,
	);
}
