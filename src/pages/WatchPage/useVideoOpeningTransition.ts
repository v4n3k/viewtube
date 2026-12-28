'use client';

import { PATH_GENERATORS } from '@/shared/config/routes';
import { useConsumeTransitionImage } from '@/shared/lib/transitionImage';
import { useEffect, useState } from 'react';

function waitForVideoTransition(name: string) {
	const transition = (
		document as Document & { activeViewTransition?: ViewTransition | null }
	).activeViewTransition;
	if (transition) return transition.finished;

	// Older browsers expose the pseudo-element animations but not the transition.
	const animations = document
		.getAnimations()
		.filter(
			({ effect }) =>
				effect instanceof KeyframeEffect &&
				effect.pseudoElement?.endsWith(`(${name})`),
		);
	return Promise.allSettled(animations.map(animation => animation.finished));
}

export function useVideoOpeningTransition(videoId: number) {
	const preview = useConsumeTransitionImage(PATH_GENERATORS.video(videoId));
	const [isOpening, setIsOpening] = useState(
		() =>
			!!preview &&
			typeof document !== 'undefined' &&
			typeof document.startViewTransition === 'function' &&
			!window.matchMedia('(prefers-reduced-motion: reduce)').matches,
	);

	useEffect(() => {
		if (!isOpening || !preview) return;
		let active = true;
		function finishOpening() {
			if (active) setIsOpening(false);
		}
		void waitForVideoTransition(preview.name).then(
			finishOpening,
			finishOpening,
		);
		return () => {
			active = false;
		};
	}, [isOpening, preview]);

	return { isOpening, thumbnailSrc: preview?.src };
}
