'use client';

import clsx from 'clsx';
import {
	type ComponentProps,
	type MouseEvent,
	startTransition,
	useImperativeHandle,
	useLayoutEffect,
	useMemo,
	useRef,
	useState,
	ViewTransition,
} from 'react';
import { Show } from '../helpers';
import styles from './ExpandableText.module.css';

type ExpansionProps =
	| { isExpanded: boolean; onExpandedChange: (expanded: boolean) => void }
	| { isExpanded?: never; onExpandedChange?: never };

type ExpandableTextProps = ComponentProps<'p'> &
	ExpansionProps & {
		textClassName?: string;
		maxLines?: number;
		children: React.ReactNode;
		onOverflowChange?: (hasOverflow: boolean) => void;
	};

function measureTextOverflow(element: HTMLParagraphElement, maxLines: number) {
	element.style.setProperty('--expandable-text-max-lines', String(maxLines));
	const originalClassName = element.className;

	element.className = styles.text;
	const fullHeight = element.scrollHeight;

	element.className = clsx(styles.text, styles.clamped);
	const clampedHeight = element.clientHeight;

	element.className = originalClassName;
	return fullHeight > clampedHeight;
}

export const ExpandableText = ({
	ref,
	textClassName,
	className,
	children,
	maxLines = 3,
	isExpanded: controlledExpanded,
	onExpandedChange,
	onOverflowChange,
}: ExpandableTextProps) => {
	const [internalExpanded, setInternalExpanded] = useState(false);
	const isExpanded = controlledExpanded ?? internalExpanded;
	const setIsExpanded = onExpandedChange ?? setInternalExpanded;
	const [shouldShowButton, setShouldShowButton] = useState(false);

	const textRef = useRef<HTMLParagraphElement | null>(null);
	useImperativeHandle(ref, () => textRef.current!, []);

	const textContent = useMemo(() => String(children || '').trim(), [children]);

	useLayoutEffect(() => {
		const element = textRef.current;
		if (!element) return;

		const hasOverflow = measureTextOverflow(element, maxLines);

		startTransition(() => {
			setShouldShowButton(hasOverflow);
			onOverflowChange?.(hasOverflow);
		});
	}, [textContent, maxLines, onOverflowChange]);

	const toggleExpand = (event: MouseEvent<HTMLButtonElement>) => {
		event.stopPropagation();
		startTransition(() => setIsExpanded(!isExpanded));
	};

	return (
		<div className={clsx(styles.expandableText, className)}>
			<ViewTransition
				default='none'
				update={isExpanded ? 'text-expand' : 'text-collapse'}
			>
				<p
					className={clsx(styles.text, textClassName, {
						[styles.clamped]: !isExpanded,
					})}
					ref={textRef}
				>
					{textContent}
				</p>
			</ViewTransition>
			<Show when={shouldShowButton}>
				<ViewTransition default='none' update='text-toggle'>
					<button
						type='button'
						className={clsx(styles.button, { [styles.showLess]: isExpanded })}
						onClick={toggleExpand}
						aria-expanded={isExpanded}
					>
						{isExpanded ? 'Show less' : 'Show more'}
					</button>
				</ViewTransition>
			</Show>
		</div>
	);
};
