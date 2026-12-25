const key = 'viewtube:playback';

export function restorePreferences(video: HTMLVideoElement, muted: boolean) {
	try {
		// Keep preferences saved before the Video.js migration.
		const saved = JSON.parse(
			localStorage.getItem(key) ?? localStorage.getItem('plyr') ?? 'null',
		);
		if (!saved) return;
		if (Number.isFinite(saved.volume) && saved.volume >= 0 && saved.volume <= 1)
			video.volume = saved.volume;
		if (!muted && typeof saved.muted === 'boolean') video.muted = saved.muted;
		if (Number.isFinite(saved.speed) && saved.speed >= 0.5 && saved.speed <= 4)
			video.defaultPlaybackRate = video.playbackRate = saved.speed;
	} catch {
		// Storage may be disabled or contain invalid data.
	}
}

export function savePreferences(video: HTMLVideoElement) {
	if (video.readyState < HTMLMediaElement.HAVE_METADATA) return;
	const { volume, muted, playbackRate: speed } = video;
	// Keep the selected speed when the browser reloads an expired source.
	if (video.defaultPlaybackRate !== speed) video.defaultPlaybackRate = speed;
	try {
		localStorage.setItem(key, JSON.stringify({ volume, muted, speed }));
	} catch {
		// Playback still works without storage.
	}
}
