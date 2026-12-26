'use client';

import { PATH_GENERATORS } from '@/shared/config/routes';
import { useTransitionImage } from '@/shared/lib/useTransitionImage';
import { useEffect, useState } from 'react';

function waitForExpansion(name: string) {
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

export function useWatchTransition(videoId: number) {
	const preview = useTransitionImage(PATH_GENERATORS.video(videoId));
	const [opening, setOpening] = useState(
		() =>
			!!preview &&
			typeof document !== 'undefined' &&
			typeof document.startViewTransition === 'function' &&
			!window.matchMedia('(prefers-reduced-motion: reduce)').matches,
	);

	useEffect(() => {
		if (!opening || !preview) return;
		let active = true;
		function finish() {
			if (active) setOpening(false);
		}
		void waitForExpansion(preview.name).then(finish, finish);
		return () => {
			active = false;
		};
	}, [opening, preview]);

	return { opening, thumbnail: preview?.src };
}
