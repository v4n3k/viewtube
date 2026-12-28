'use client';

import { useEffect, useRef, useState } from 'react';
import { createStore } from 'zustand/vanilla';

type TransitionImage = { href: string; name: string; src: string };
const transitionImageStore = createStore<TransitionImage | null>(() => null);

// Keep only the last clicked image. currentSrc reuses the already decoded
// Next Image variant even when the destination requests a larger size.
export function useCaptureTransitionImage(href: string, name: string) {
	const ref = useRef<HTMLImageElement>(null);

	function onNavigate() {
		const src = ref.current?.currentSrc ?? '';
		transitionImageStore.setState({ href, name, src }, true);
	}

	return { ref, onNavigate };
}

export function useConsumeTransitionImage(href: string) {
	const [snapshot] = useState(() => {
		const image = transitionImageStore.getState();
		return image?.href === href ? image : undefined;
	});

	// Consume only after commit. A newer navigation may already have replaced it.
	useEffect(() => {
		if (snapshot && transitionImageStore.getState() === snapshot) {
			transitionImageStore.setState(null, true);
		}
	}, [snapshot]);

	return snapshot?.href === href ? snapshot : undefined;
}
