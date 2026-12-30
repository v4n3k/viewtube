import clsx from 'clsx';
import type { ComponentProps } from 'react';
import { CircularLoader } from '../CircularLoader';
import styles from './Button.module.css';
import {
	getButtonClassName,
	type ButtonStyleProps,
} from './getButtonClassName';

interface ButtonProps extends ComponentProps<'button'>, ButtonStyleProps {
	isLoading?: boolean;
}

export const Button = ({
	children,
	className,
	disabled,
	background,
	variant,
	fullWidth,
	isLoading = false,
	size,
	...props
}: ButtonProps) => {
	return (
		<button
			className={getButtonClassName({
				background,
				variant,
				size,
				fullWidth,
				className,
				disabled: disabled || isLoading,
			})}
			disabled={disabled || isLoading}
			{...props}
		>
			<span
				className={clsx(styles.buttonContent, { [styles.hidden]: isLoading })}
			>
				{children}
			</span>

			{isLoading && (
				<span className={styles.loaderWrapper}>
					<CircularLoader size='sm' />
				</span>
			)}
		</button>
	);
};
