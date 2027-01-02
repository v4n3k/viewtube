'use client';

import { useId, useRef, type KeyboardEvent, type ReactNode } from 'react';
import { MoreIcon } from './icons';
import { Link } from './Link';
import styles from './DropdownMenu.module.css';

type MenuItem = { label: string; icon: ReactNode } & (
	| { href: string }
	| { onSelect: () => void; disabled?: boolean; danger?: boolean }
);

interface DropdownMenuProps {
	label: string;
	items: MenuItem[];
}

const enabledItem = '[role="menuitem"]:not(:disabled)';

export function DropdownMenu({ label, items }: DropdownMenuProps) {
	const id = useId();
	const anchor = `--menu-${id}`;
	const trigger = useRef<HTMLButtonElement>(null);
	const menu = useRef<HTMLDivElement>(null);

	function close() {
		menu.current?.hidePopover();
		trigger.current?.focus({ preventScroll: true });
	}

	function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
		if (event.key === 'Tab') {
			close();
			return;
		}
		const options = Array.from(
			event.currentTarget.querySelectorAll<HTMLElement>(enabledItem),
		);
		const index = options.indexOf(document.activeElement as HTMLElement);
		const last = options.length - 1;
		let next: number;
		switch (event.key) {
			case 'ArrowDown':
				next = index === last ? 0 : index + 1;
				break;
			case 'ArrowUp':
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
		options[next]?.focus();
	}

	return (
		<>
			<button
				ref={trigger}
				type='button'
				className={styles.trigger}
				style={{ anchorName: anchor }}
				aria-label={label}
				aria-haspopup='menu'
				popoverTarget={id}
			>
				<MoreIcon aria-hidden />
			</button>
			<div
				id={id}
				ref={menu}
				popover='auto'
				role='menu'
				aria-label={label}
				className={styles.menu}
				style={{ positionAnchor: anchor }}
				onKeyDown={handleKeyDown}
				onToggle={event => {
					if (event.newState === 'open') {
						event.currentTarget
							.querySelector<HTMLElement>(enabledItem)
							?.focus();
					}
				}}
			>
				{items.map(item => {
					const content = (
						<>
							{item.icon}
							{item.label}
						</>
					);
					return 'href' in item ? (
						<Link
							key={item.label}
							variant='unstyled'
							role='menuitem'
							tabIndex={-1}
							href={item.href}
							onClick={close}
						>
							{content}
						</Link>
					) : (
						<button
							key={item.label}
							type='button'
							role='menuitem'
							tabIndex={-1}
							disabled={item.disabled}
							className={item.danger ? styles.danger : undefined}
							onClick={() => {
								close();
								item.onSelect();
							}}
						>
							{content}
						</button>
					);
				})}
			</div>
		</>
	);
}
