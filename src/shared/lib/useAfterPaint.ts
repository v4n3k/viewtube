'use client';

import { useEffect, useState } from 'react';

// Give the primary content a frame before mounting secondary UI.
export function useAfterPaint(enabled: boolean) {
	const [ready, setReady] = useState(false);
	useEffect(() => {
		if (!enabled || ready) return;
		let frame = requestAnimationFrame(() => {
			frame = requestAnimationFrame(() => setReady(true));
		});
		return () => cancelAnimationFrame(frame);
	}, [enabled, ready]);
	return enabled && ready;
}
