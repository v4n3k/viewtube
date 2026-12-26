'use client';

import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef, useState } from 'react';

const key = ['navigation-image'] as const;
type ImageSnapshot = { href: string; name: string; src: string };

// Keep only the last clicked image. currentSrc reuses the already decoded
// Next Image variant even when the destination requests a larger size.
export function useImageSource(href: string, name: string) {
	const client = useQueryClient();
	const ref = useRef<HTMLImageElement>(null);

	function onNavigate() {
		const src = ref.current?.currentSrc ?? '';
		client.setQueryData<ImageSnapshot>(key, { href, name, src });
	}

	return { ref, onNavigate };
}

export function useTransitionImage(href: string) {
	const client = useQueryClient();
	const [snapshot] = useState(() => {
		const image = client.getQueryData<ImageSnapshot>(key);
		return image?.href === href ? image : undefined;
	});

	// Consume only after commit. A newer navigation may already have replaced it.
	useEffect(() => {
		if (snapshot && client.getQueryData(key) === snapshot) {
			client.removeQueries({ queryKey: key, exact: true });
		}
	}, [client, snapshot]);

	return snapshot?.href === href ? snapshot : undefined;
}
