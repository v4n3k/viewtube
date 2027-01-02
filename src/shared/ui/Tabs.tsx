'use client';

import clsx from 'clsx';
import { useId, type KeyboardEvent, type ReactNode } from 'react';
import styles from './Tabs.module.css';

interface TabsProps<T extends string> {
	tabs: readonly { value: T; label: string }[];
	value: T;
	onChange: (value: T) => void;
	'aria-label': string;
	className?: string;
	children: ReactNode;
}

export function Tabs<T extends string>({
	tabs,
	value,
	onChange,
	'aria-label': label,
	className,
	children,
}: TabsProps<T>) {
	const panelId = useId();
	const tabId = (value: T) => `${panelId}-${value}`;

	function handleKeyDown(
		event: KeyboardEvent<HTMLButtonElement>,
		index: number,
	) {
		const last = tabs.length - 1;
		let next: number;
		switch (event.key) {
			case 'ArrowRight':
				next = index === last ? 0 : index + 1;
				break;
			case 'ArrowLeft':
				next = index === 0 ? last : index - 1;
				break;
			case 'Home':
				next = 0;
				break;
			case 'End':
				next = last;
				break;
			default:
				return;
		}
		event.preventDefault();
		const nextValue = tabs[next].value;
		document.getElementById(tabId(nextValue))?.focus();
		onChange(nextValue);
	}

	return (
		<>
			<div
				className={clsx(styles.tabs, className)}
				role='tablist'
				aria-label={label}
			>
				{tabs.map((tab, index) => (
					<button
						key={tab.value}
						id={tabId(tab.value)}
						type='button'
						role='tab'
						aria-selected={value === tab.value}
						aria-controls={panelId}
						tabIndex={value === tab.value ? 0 : -1}
						className={styles.tab}
						onClick={() => onChange(tab.value)}
						onKeyDown={event => handleKeyDown(event, index)}
					>
						{tab.label}
					</button>
				))}
			</div>
			<div role='tabpanel' id={panelId} aria-labelledby={tabId(value)}>
				{children}
			</div>
		</>
	);
}
