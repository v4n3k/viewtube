'use client';

import { PATH_GENERATORS } from '@/shared/config/routes';
import { useImageSource } from '@/shared/lib/useTransitionImage';
import { useId } from 'react';
import { avatarTransition } from './avatarTransition';

export function useChannelLink(id: number) {
	const href = PATH_GENERATORS.channel(id);
	// The same channel can appear in many cards or comments on one page.
	const name = 'avatar-' + useId().replace(/[^a-zA-Z0-9_-]/g, '');
	const { ref, onNavigate } = useImageSource(href, name);
	return {
		ref,
		transition: avatarTransition(name),
		link: { href, onNavigate, transitionTypes: ['open-channel'] },
	};
}
