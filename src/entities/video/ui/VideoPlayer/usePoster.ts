'use client';

import { useEffect, useState } from 'react';

// The card and player can use different resolutions of the same image.
// Keep the cached thumbnail until the full-size poster is ready to paint.
export function usePoster(url?: string, thumbnail?: string) {
	const [loaded, setLoaded] = useState<string>();
	useEffect(() => {
		if (!url || !thumbnail || url === thumbnail) return;
		const image = new Image();
		image.onload = () => setLoaded(url);
		image.src = url;
		return () => {
			image.onload = null;
		};
	}, [url, thumbnail]);
	if (!url || !thumbnail) return url || thumbnail;
	return loaded === url ? url : thumbnail;
}
