const frameInterval = 1000 / 12;

export function startAmbientMode(
	video: HTMLVideoElement,
	canvas: HTMLCanvasElement,
	container: HTMLElement,
) {
	const context = canvas.getContext('2d');
	if (!context) return;

	let inView = false;
	let hasFrame = false;
	let pendingFrame: number | undefined;
	let lastDraw = 0;
	const poster = new Image();
	const atStart = () =>
		video.paused && !video.currentTime && !video.played.length;

	// The canvas lives in the viewport-sized shell, outside the scrolling column.
	function position() {
		if (!inView || !hasFrame) return;
		const { left, top, width, height, bottom } = video.getBoundingClientRect();
		const visibleHeight = bottom - container.getBoundingClientRect().top;
		canvas.style.translate = `${left}px ${top}px`;
		canvas.style.width = `${width}px`;
		canvas.style.height = `${height}px`;
		// Fade the last strip of light as the player scrolls behind the header.
		canvas.style.setProperty(
			'--ambient-visibility',
			String(Math.min(1, Math.max(0, visibleHeight / 100))),
		);
	}

	const draw = (source: HTMLVideoElement | HTMLImageElement, alpha: number) => {
		context.globalAlpha = alpha;
		context.drawImage(source, 0, 0, canvas.width, canvas.height);
		// Start the opacity transition only once the canvas has pixels.
		if (!hasFrame) {
			hasFrame = true;
			position();
		}
	};

	function onFrame(now: number) {
		if (video.paused || video.ended || canvas.hidden) return;
		if (now - lastDraw >= frameInterval && !video.seeking) {
			// Blend successive frames to soften flashes and scene changes.
			draw(video, 0.22);
			lastDraw = now;
		}
		pendingFrame = video.requestVideoFrameCallback(onFrame);
	}

	function cancelFrame() {
		if (pendingFrame === undefined) return;
		video.cancelVideoFrameCallback(pendingFrame);
		pendingFrame = undefined;
	}

	function refresh() {
		cancelFrame();
		canvas.hidden = !inView || document.hidden;
		if (canvas.hidden) return;
		position();
		if (atStart()) {
			if (!poster.complete) return;
			if (poster.naturalWidth) return draw(poster, 1);
		}
		if (video.readyState < HTMLMediaElement.HAVE_CURRENT_DATA) return;
		draw(video, 1);
		if (!video.paused && !video.ended)
			pendingFrame = video.requestVideoFrameCallback?.(onFrame);
	}

	const visibility = new IntersectionObserver(([entry]) => {
		inView = entry.isIntersecting;
		refresh();
	});
	const resize = new ResizeObserver(position);
	visibility.observe(video);
	resize.observe(video);
	// The header can wrap or change height without resizing the video.
	resize.observe(container);
	const events = ['loadeddata', 'playing', 'pause', 'seeked', 'ended'];
	if (!video.requestVideoFrameCallback) events.push('timeupdate');
	for (const event of events) video.addEventListener(event, refresh);
	document.addEventListener('visibilitychange', refresh);
	container.addEventListener('scroll', position, true);
	// Keep the same canvas and visibility observer when the thumbnail is upgraded.
	function updatePoster() {
		if (!atStart()) return;
		if (video.poster) poster.src = video.poster;
		else {
			poster.removeAttribute('src');
			refresh();
		}
	}
	const posterChanges = new MutationObserver(updatePoster);
	posterChanges.observe(video, { attributeFilter: ['poster'] });
	poster.onload = poster.onerror = () => {
		if (atStart()) refresh();
	};
	if (video.poster) updatePoster();

	return () => {
		cancelFrame();
		posterChanges.disconnect();
		poster.onload = null;
		poster.onerror = null;
		visibility.disconnect();
		resize.disconnect();
		for (const event of events) video.removeEventListener(event, refresh);
		document.removeEventListener('visibilitychange', refresh);
		container.removeEventListener('scroll', position, true);
	};
}
