'use client';

import { keys, type Session } from '@/shared/api';
import { PATH_GENERATORS } from '@/shared/config/routes';
import { useImageSource } from '@/shared/lib/useTransitionImage';
import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { videoOptions } from '../api/queries';
import { videoTransition } from '../lib/transitions';
import { loadVideoSkin } from './VideoPlayer/loadVideoSkin';

export function useVideoLink(id: number) {
	const href = PATH_GENERATORS.video(id);
	const transition = videoTransition(id);
	const { ref, onNavigate } = useImageSource(href, transition.name);
	const router = useRouter();
	const client = useQueryClient();
	const timer = useRef<number | undefined>(undefined);

	function cancel() {
		clearTimeout(timer.current);
	}

	useEffect(() => cancel, []);

	function prepareVideo() {
		cancel();
		// A failed speculative import must not prevent navigation or a retry.
		void loadVideoSkin().catch(() => {});
		const session = client.getQueryData<Session | null>(keys.session);
		if (session !== undefined) {
			void client.prefetchQuery({
				...videoOptions(id, session?.channelId ?? null),
				retry: false,
			});
		}
	}

	function prefetch() {
		router.prefetch(href);
		prepareVideo();
	}

	return {
		ref,
		transition,
		link: {
			href,
			transitionTypes: ['open-video'],
			prefetch: false,
			onNavigate: () => {
				prepareVideo();
				onNavigate();
			},
			onPointerDown: (event: React.PointerEvent<HTMLAnchorElement>) => {
				if (event.isPrimary && event.button === 0) prefetch();
			},
			onFocus: prefetch,
			onMouseEnter: () => {
				timer.current = window.setTimeout(prefetch, 150);
			},
			onMouseLeave: cancel,
		},
	};
}
