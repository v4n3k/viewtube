'use client';

import { CircularLoader } from '@/shared/ui/CircularLoader';
import {
	BufferingIndicator,
	Container,
	Controls,
	FullscreenButton,
	Gesture,
	Hotkey,
	MuteButton,
	PiPButton,
	PlayButton,
	StatusAnnouncer,
	Time,
	TimeSlider,
	VolumeSlider,
	useMedia,
	usePlaybackRateOptions,
} from '@videojs/react';
import { Video, VideoPlayer, usePlayer } from '@videojs/react/video';
import type { ComponentPropsWithoutRef, Ref } from 'react';
import {
	TbArrowsMaximize,
	TbArrowsMinimize,
	TbPictureInPicture,
	TbPlayerPauseFilled,
	TbPlayerPlayFilled,
	TbVolume,
	TbVolumeOff,
} from 'react-icons/tb';
import { AmbientMode } from './AmbientMode';
import styles from './VideoSkin.module.css';

export interface VideoSkinProps extends ComponentPropsWithoutRef<'video'> {
	videoRef: Ref<HTMLVideoElement>;
}

export function VideoSkin({ videoRef, ...props }: VideoSkinProps) {
	return (
		<VideoPlayer defaultPlaybackRates={[0.5, 0.75, 1, 1.25, 1.5, 1.75, 2, 4]}>
			<Container className={styles.player}>
				<Video {...props} ref={videoRef} />
				<Gesture type='tap' pointer='mouse' action='togglePaused' />
				<Gesture type='doubletap' pointer='mouse' action='toggleFullscreen' />
				<Hotkey keys='Space' action='togglePaused' />
				<Hotkey keys='k' action='togglePaused' />
				<Hotkey keys='m' action='toggleMuted' />
				<Hotkey keys='f' action='toggleFullscreen' />
				<Hotkey keys='p' action='togglePictureInPicture' />
				<Hotkey keys='ArrowLeft' action='seekStep' />
				<Hotkey keys='ArrowRight' action='seekStep' />
				<Hotkey keys='ArrowUp' action='volumeStep' />
				<Hotkey keys='ArrowDown' action='volumeStep' />
				<Hotkey keys='0-9' action='seekToPercent' />
				<StatusAnnouncer />
				<BufferingIndicator className={styles.buffering}>
					<CircularLoader />
				</BufferingIndicator>
				<PlayButton className={styles.start}>
					<TbPlayerPlayFilled aria-hidden />
				</PlayButton>
				<ControlBar previewUrl={props.poster} />
			</Container>
		</VideoPlayer>
	);
}

function ControlBar({ previewUrl }: { previewUrl?: string }) {
	return (
		<Controls.Root>
			<Controls.Content className={styles.controls}>
				<TimeSlider.Root className={styles.slider}>
					<TimeSlider.Track className={styles.track}>
						<TimeSlider.Buffer className={styles.buffer} />
						<TimeSlider.Fill className={styles.fill} />
					</TimeSlider.Track>
					<TimeSlider.Thumb className={styles.thumb} />
					<TimeSlider.Preview className={styles.preview}>
						<TimeSlider.Value type='pointer' />
					</TimeSlider.Preview>
				</TimeSlider.Root>
				<Controls.Group className={styles.row} aria-label='Playback controls'>
					<PlayButton
						render={(props, state) => (
							<button {...props}>
								{state.paused ? (
									<TbPlayerPlayFilled aria-hidden />
								) : (
									<TbPlayerPauseFilled aria-hidden />
								)}
							</button>
						)}
					/>
					<MuteButton
						render={(props, state) => (
							<button {...props}>
								{state.volumeLevel === 'off' ? (
									<TbVolumeOff aria-hidden />
								) : (
									<TbVolume aria-hidden />
								)}
							</button>
						)}
					/>
					<VolumeSlider.Root className={styles.slider}>
						<VolumeSlider.Track className={styles.track}>
							<VolumeSlider.Fill className={styles.fill} />
						</VolumeSlider.Track>
						<VolumeSlider.Thumb className={styles.thumb} />
					</VolumeSlider.Root>
					<Time.Group className={styles.time}>
						<Time.Value type='current' />
						<Time.Separator />
						<Time.Value type='duration' />
					</Time.Group>
					<Speed />
					<AmbientControl previewUrl={previewUrl} />
					<PiPButton>
						<TbPictureInPicture aria-hidden />
					</PiPButton>
					<FullscreenButton
						render={(props, state) => (
							<button {...props}>
								{state.fullscreen ? (
									<TbArrowsMinimize aria-hidden />
								) : (
									<TbArrowsMaximize aria-hidden />
								)}
							</button>
						)}
					/>
				</Controls.Group>
			</Controls.Content>
		</Controls.Root>
	);
}

function AmbientControl({ previewUrl }: { previewUrl?: string }) {
	const media = useMedia();
	const fullscreen = usePlayer(state => state.isFullscreen);
	return !fullscreen && media instanceof HTMLVideoElement ? (
		<AmbientMode video={media} previewUrl={previewUrl} />
	) : null;
}

function Speed() {
	const speed = usePlaybackRateOptions();
	if (!speed || speed.hidden) return null;
	return (
		<select
			aria-label='Playback speed'
			title='Playback speed'
			value={speed.value}
			onChange={event => speed.setValue(event.currentTarget.value)}
		>
			{speed.options.map(option => (
				<option key={option.value} value={option.value}>
					{option.label}
				</option>
			))}
		</select>
	);
}
