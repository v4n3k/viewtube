'use client';

import { useLayoutEffect, useRef } from 'react';

export function useScrollToTitleOnCollapse(isExpanded: boolean) {
	const titleRef = useRef<HTMLHeadingElement>(null);
	const descriptionRef = useRef<HTMLParagraphElement>(null);
	const wasExpanded = useRef(isExpanded);

	useLayoutEffect(() => {
		const collapsed = wasExpanded.current && !isExpanded;
		wasExpanded.current = isExpanded;

		if (!collapsed) return;

		const text = descriptionRef.current;
		const scroller = text?.closest('main')?.parentElement;

		if (!text || !scroller) return;

		const visibleTop = scroller.getBoundingClientRect().top;
		if (text.getBoundingClientRect().bottom > visibleTop) return;

		titleRef.current?.scrollIntoView({
			block: 'start',
			behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
				? 'instant'
				: 'smooth',
		});
	}, [isExpanded]);

	return { titleRef, descriptionRef };
}
