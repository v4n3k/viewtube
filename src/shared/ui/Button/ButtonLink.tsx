import type { ComponentProps } from 'react';
import { Link } from '../Link';
import styles from './Button.module.css';
import {
	getButtonClassName,
	type ButtonStyleProps,
} from './getButtonClassName';

type ButtonLinkProps = Omit<
	ComponentProps<typeof Link>,
	'variant' | 'active' | 'type'
> &
	ButtonStyleProps;

export const ButtonLink = ({
	children,
	className,
	background,
	variant,
	fullWidth,
	size,
	...props
}: ButtonLinkProps) => (
	<Link
		{...props}
		variant='unstyled'
		className={getButtonClassName({
			background,
			variant,
			fullWidth,
			size,
			className,
		})}
	>
		<span className={styles.buttonContent}>{children}</span>
	</Link>
);
