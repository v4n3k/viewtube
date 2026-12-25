'use client';

import { errors } from '@/shared/lib/errors';
import { ErrorState } from '@/shared/ui/ErrorState';
import clsx from 'clsx';
import dynamic from 'next/dynamic';
import { useRef, useState } from 'react';
import type { VideoSkinProps } from './VideoSkin';
import { restorePreferences, savePreferences } from './preferences';
import styles from './VideoPlayer.module.css';

function NativeVideo({ videoRef, ...props }: VideoSkinProps) {
	return <video {...props} ref={videoRef} controls />;
}

const VideoSkin = dynamic<VideoSkinProps>(
	() =>
		import('./VideoSkin').then(mod => mod.VideoSkin).catch(() => NativeVideo),
	{ ssr: false },
);

interface VideoPlayerProps {
	className?: string;
	src: string;
	previewUrl?: string;
	autoplay?: boolean;
	loop?: boolean;
	muted?: boolean;
	onWatch?: () => void;
	renewSource: () => Promise<string | undefined>;
}

// Mounted with the video ID as key. Renewing a signed URL after a mutation
// must not restart playback of the same video.
export function VideoPlayer({
	src,
	previewUrl,
	className,
	autoplay = false,
	loop = false,
	muted = false,
	onWatch,
	renewSource,
}: VideoPlayerProps) {
	const [element, setElement] = useState<HTMLVideoElement | null>(null);
	const [source, setSource] = useState(src);
	const [failed, setFailed] = useState(false);
	const failedSource = useRef<string | null>(null);
	const playing = useRef(false);
	const watched = useRef(false);
	const resume = useRef<{ time: number; play: boolean } | null>(null);

	async function recover(video: HTMLVideoElement) {
		if (!video.error || !video.isConnected) return;
		const url = video.currentSrc || video.src;
		if (failedSource.current === url) return;
		if (
			failedSource.current !== null ||
			video.error.code === MediaError.MEDIA_ERR_DECODE
		) {
			setFailed(true);
			return;
		}
		failedSource.current = url;
		const position = { time: video.currentTime, play: playing.current };
		const fresh = await renewSource().catch(() => undefined);
		if (!video.isConnected) return;
		if (!fresh || fresh === source) {
			setFailed(true);
			return;
		}
		resume.current = position.time || position.play ? position : null;
		setSource(fresh);
	}

	function onMetadata(video: HTMLVideoElement) {
		const position = resume.current;
		if (!position) {
			restorePreferences(video, muted);
			return;
		}
		resume.current = null;
		video.currentTime = position.time;
		// If autoplay is blocked, the play button stays available.
		if (position.play) void video.play().catch(() => {});
	}

	function trackWatch(video: HTMLVideoElement) {
		if (watched.current || !Number.isFinite(video.duration) || !video.duration)
			return;
		const { played } = video;
		let elapsed = 0;
		for (let i = 0; i < played.length; i++)
			elapsed += played.end(i) - played.start(i);
		if (elapsed >= Math.min(5, video.duration * 0.2)) {
			watched.current = true;
			onWatch?.();
		}
	}

	return (
		<div className={clsx(styles.wrapper, className)}>
			{failed ? (
				<ErrorState className={styles.error} message={errors.playback} />
			) : (
				<VideoSkin
					videoRef={setElement}
					poster={previewUrl}
					// A cached file can finish loading before React commits the lazy skin.
					src={element ? source : undefined}
					autoPlay={autoplay}
					loop={loop}
					muted={muted}
					playsInline
					onPlaying={() => {
						playing.current = true;
						failedSource.current = null;
					}}
					onPause={event => {
						if (!event.currentTarget.error) playing.current = false;
					}}
					onLoadedMetadata={event => onMetadata(event.currentTarget)}
					onTimeUpdate={event => trackWatch(event.currentTarget)}
					onError={event => void recover(event.currentTarget)}
					onVolumeChange={event => savePreferences(event.currentTarget)}
					onRateChange={event => savePreferences(event.currentTarget)}
				/>
			)}
		</div>
	);
}
