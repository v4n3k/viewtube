import clsx from 'clsx';
import type { CSSProperties } from 'react';
import styles from './CircularLoader.module.css';

type ContainerStyle = CSSProperties & {
	'--padding-y': string;
};

interface CircularLoaderProps {
	className?: string;
	onFullScreen?: boolean;
	fullWidth?: boolean;
	paddingY?: string;
	size?: 'sm' | 'md';
	color?: 'grey' | 'contrast';
}

export const CircularLoader = ({
	className,
	onFullScreen = false,
	fullWidth = true,
	paddingY = '0px',
	size = 'md',
	color = 'grey',
}: CircularLoaderProps) => {
	const containerStyle: ContainerStyle = {
		'--padding-y': paddingY,
	};

	const strokeColor =
		color === 'grey' ? 'var(--color-secondary)' : 'var(--color-text)';

	const circleStyle: CSSProperties = {
		stroke: strokeColor,
	};

	return (
		<div
			className={clsx(
				styles.circularLoader,
				{
					[styles.onFullScreen]: onFullScreen,
					[styles.fullWidth]: fullWidth,
				},
				className,
			)}
			style={containerStyle}
			role='progressbar'
			aria-label='Loading'
		>
			<svg
				className={clsx(styles.loaderSvg, styles[`size-${size}`])}
				viewBox='22 22 44 44'
			>
				<circle
					className={clsx(styles.loaderCircle, styles[`circleSize-${size}`])}
					cx='44'
					cy='44'
					r='20'
					fill='none'
					style={circleStyle}
				/>
			</svg>
		</div>
	);
};
