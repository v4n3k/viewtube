'use client';

import { useLayoutEffect, useRef } from 'react';

export function useScrollToTitleOnCollapse(isExpanded: boolean) {
	const titleRef = useRef<HTMLHeadingElement>(null);
	const descriptionRef = useRef<HTMLParagraphElement>(null);
	const wasExpanded = useRef(isExpanded);

	useLayoutEffect(() => {
		if (wasExpanded.current === isExpanded) return;
		wasExpanded.current = isExpanded;

		const text = descriptionRef.current;
		const scroller = text?.closest('main')?.parentElement;

		if (!text || !scroller) return;

		const visibleTop = scroller.getBoundingClientRect().top;
		const root = document.documentElement;
		root.style.setProperty('--video-scroll-top', `${visibleTop}px`);

		if (!isExpanded && text.getBoundingClientRect().bottom <= visibleTop) {
			// Capture the final scroll position so the transition owns all motion.
			const selector = ':active-view-transition-type(video-description)';
			const transitioning =
				CSS.supports(`selector(${selector})`) && root.matches(selector);
			const reducedMotion = window.matchMedia(
				'(prefers-reduced-motion: reduce)',
			).matches;
			titleRef.current?.scrollIntoView({
				block: 'start',
				behavior: transitioning || reducedMotion ? 'instant' : 'smooth',
			});
		}

		return () => {
			root.style.removeProperty('--video-scroll-top');
		};
	}, [isExpanded]);

	return { titleRef, descriptionRef };
}
