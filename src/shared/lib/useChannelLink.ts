'use client';

import { PATH_GENERATORS } from '@/shared/config/routes';
import { useId } from 'react';
import { avatarTransition } from './avatarTransition';
import { useCaptureTransitionImage } from './transitionImage';

export function useChannelLink(channelId: number) {
	const href = PATH_GENERATORS.channel(channelId);
	// The same channel can appear in many cards or comments on one page.
	const id = useId();
	const name = `avatar-${id}`;
	const { ref, onNavigate } = useCaptureTransitionImage(href, name);
	return {
		ref,
		transition: avatarTransition(name),
		link: { href, onNavigate, transitionTypes: ['open-channel'] },
	};
}
