'use client';

import { useEffect, useState } from 'react';

// The card and player can use different resolutions of the same image.
// Keep the cached thumbnail until the full-size poster is ready to paint.
export function useVideoPoster(posterSrc?: string, thumbnailSrc?: string) {
	const [loadedPosterSrc, setLoadedPosterSrc] = useState<string>();
	useEffect(() => {
		if (!posterSrc || !thumbnailSrc || posterSrc === thumbnailSrc) return;
		const image = new Image();
		image.onload = () => setLoadedPosterSrc(posterSrc);
		image.src = posterSrc;
		return () => {
			image.onload = null;
		};
	}, [posterSrc, thumbnailSrc]);
	if (!posterSrc || !thumbnailSrc) return posterSrc || thumbnailSrc;
	return loadedPosterSrc === posterSrc ? posterSrc : thumbnailSrc;
}
