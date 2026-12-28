'use client';

import { getCachedSession } from '@/shared/api';
import { PATH_GENERATORS } from '@/shared/config/routes';
import { useCaptureTransitionImage } from '@/shared/lib/transitionImage';
import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { videoOptions } from '../api/queries';
import { videoTransition } from '../lib/transitions';
import { loadVideoSkin } from './VideoPlayer/loadVideoSkin';

export function useVideoLink(id: number) {
	const href = PATH_GENERATORS.video(id);
	const transition = videoTransition(id);
	const { ref, onNavigate } = useCaptureTransitionImage(href, transition.name);
	const router = useRouter();
	const client = useQueryClient();
	const prefetchTimer = useRef<number | undefined>(undefined);

	function clearPrefetchTimer() {
		clearTimeout(prefetchTimer.current);
	}

	useEffect(() => {
		return clearPrefetchTimer;
	}, []);

	function preloadVideoResources() {
		clearPrefetchTimer();
		// A failed speculative import must not prevent navigation or a retry.
		void loadVideoSkin().catch(() => {});
		const session = getCachedSession(client);
		if (session !== undefined) {
			void client.prefetchQuery({
				...videoOptions(id, session?.channelId ?? null),
				retry: false,
			});
		}
	}

	function prefetchVideoPage() {
		router.prefetch(href);
		preloadVideoResources();
	}

	return {
		ref,
		transition,
		link: {
			href,
			transitionTypes: ['open-video'],
			prefetch: false,
			onNavigate: () => {
				preloadVideoResources();
				onNavigate();
			},
			onPointerDown: (event: React.PointerEvent<HTMLAnchorElement>) => {
				if (event.isPrimary && event.button === 0) prefetchVideoPage();
			},
			onFocus: prefetchVideoPage,
			onMouseEnter: () => {
				prefetchTimer.current = window.setTimeout(prefetchVideoPage, 150);
			},
			onMouseLeave: clearPrefetchTimer,
		},
	};
}
