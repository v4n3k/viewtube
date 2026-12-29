import clsx from 'clsx';
import type { CSSProperties } from 'react';
import styles from './videoAccent.module.css';

export function getVideoAccentProps(className: string, accentColor: string) {
	const style: CSSProperties & { '--accent-color': string } = {
		'--accent-color': accentColor,
	};

	return { className: clsx(className, styles.accent), style };
}
