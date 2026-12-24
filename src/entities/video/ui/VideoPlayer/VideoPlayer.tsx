'use client';

import { errors } from '@/shared/lib/errors';
import { ErrorState } from '@/shared/ui/ErrorState';
import clsx from 'clsx';
import 'plyr/dist/plyr.css';
import {
	useLayoutEffect,
	useEffect,
	useEffectEvent,
	useRef,
	useState,
} from 'react';
import { AmbientMode } from './AmbientMode';
import styles from './VideoPlayer.module.css';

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
	const videoRef = useRef<HTMLVideoElement>(null);
	const [ambientControl, setAmbientControl] = useState<HTMLElement | null>(
		null,
	);
	const [source, setSource] = useState(src);
	const [failed, setFailed] = useState(false);
	const failedSource = useRef<string | null>(null);
	const playing = useRef(false);
	const resume = useRef<{ time: number; play: boolean } | null>(null);
	const recover = useEffectEvent(async (video: HTMLVideoElement) => {
		if (!video.error || videoRef.current !== video) return;
		const url = video.currentSrc || video.src;
		if (failedSource.current === url) return;
		if (failedSource.current !== null) {
			setFailed(true);
			return;
		}
		failedSource.current = url;
		const position = { time: video.currentTime, play: playing.current };
		const fresh = await renewSource().catch(() => undefined);
		if (videoRef.current !== video) return;
		if (!fresh || fresh === source) {
			setFailed(true);
			return;
		}
		resume.current = position;
		setSource(fresh);
	});
	// Plyr moves the element during setup. Catch errors even while it is detached.
	useLayoutEffect(() => {
		const video = videoRef.current;
		if (!video) return;
		const onError = () => void recover(video);
		video.addEventListener('error', onError);
		if (video.error) onError();
		return () => video.removeEventListener('error', onError);
	}, []);

	function restorePosition(video: HTMLVideoElement) {
		const position = resume.current;
		if (!position) return;
		resume.current = null;
		video.currentTime = position.time;
		if (position.play)
			void video.play().catch(() => {
				video.controls = true;
			});
	}

	const reportWatch = useEffectEvent(() => onWatch?.());

	useEffect(() => {
		const video = videoRef.current;
		if (!video) return;
		let disposed = false;
		let player: Plyr | undefined;
		let watched = false;
		function handleTimeUpdate() {
			if (
				!video ||
				watched ||
				!Number.isFinite(video.duration) ||
				!video.duration
			)
				return;
			let elapsed = 0;
			for (let i = 0; i < video.played.length; i++)
				elapsed += video.played.end(i) - video.played.start(i);
			if (elapsed >= Math.min(5, video.duration * 0.2)) {
				watched = true;
				reportWatch();
			}
		}
		video.addEventListener('timeupdate', handleTimeUpdate);
		import('plyr')
			.then(({ default: Plyr }) => {
				if (disposed) return;
				player = new Plyr(video, {
					autoplay,
					loop: { active: loop },
					muted,
					controls: [
						'play-large',
						'play',
						'progress',
						'current-time',
						'duration',
						'mute',
						'volume',
						'pip',
						'fullscreen',
						'settings',
					],
				});
				const { buttons, controls } = player.elements;
				if (controls) {
					const slot = document.createElement('span');
					slot.style.display = 'contents';
					controls.insertBefore(
						slot,
						buttons.pip ?? buttons.fullscreen ?? null,
					);
					setAmbientControl(slot);
					player.on('enterfullscreen', () => setAmbientControl(null));
					player.on('exitfullscreen', () => setAmbientControl(slot));
				}
				if (video.error) void recover(video);
			})
			.catch(() => {
				video.controls = true;
			});
		return () => {
			disposed = true;
			video.removeEventListener('timeupdate', handleTimeUpdate);
			player?.destroy();
		};
	}, [autoplay, loop, muted]);

	return (
		<div className={clsx(styles.videoPlayerWrapper, className)}>
			<video
				className={styles.video}
				ref={videoRef}
				poster={previewUrl}
				src={source}
				onPlaying={() => {
					playing.current = true;
					failedSource.current = null;
					setFailed(false);
				}}
				onPause={event => {
					if (!event.currentTarget.error) playing.current = false;
				}}
				onLoadedMetadata={event => restorePosition(event.currentTarget)}
				controls
				playsInline
			/>
			{ambientControl && !failed && (
				<AmbientMode
					control={ambientControl}
					videoRef={videoRef}
					previewUrl={previewUrl}
				/>
			)}
			{failed && <ErrorState message={errors.playback} />}
		</div>
	);
}
