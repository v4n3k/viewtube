'use client';

import { useThemeStore } from '@/shared/lib/theme';
import { type RefObject, useContext, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { TbBulb, TbBulbOff } from 'react-icons/tb';
import { AmbientLayerContext } from './AmbientLayerContext';
import { startAmbientMode } from './startAmbientMode';
import styles from './AmbientMode.module.css';

function getPreference() {
	try {
		const saved = localStorage.getItem('ambientMode');
		if (saved !== null) return saved === 'true';
	} catch {
		// Storage may be disabled.
	}
	return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

interface AmbientModeProps {
	control: HTMLElement;
	videoRef: RefObject<HTMLVideoElement | null>;
	previewUrl?: string;
}

export function AmbientMode({
	control,
	videoRef,
	previewUrl,
}: AmbientModeProps) {
	const { layer, container } = useContext(AmbientLayerContext);
	const dark = useThemeStore(state => state.theme === 'dark');
	const [enabled, setEnabled] = useState(getPreference);
	const canvasRef = useRef<HTMLCanvasElement>(null);

	useEffect(() => {
		const video = videoRef.current;
		const canvas = canvasRef.current;
		if (canvas && video && container && layer && dark && enabled)
			return startAmbientMode(video, canvas, container, previewUrl);
	}, [videoRef, layer, container, dark, enabled, previewUrl]);

	if (!dark || !layer) return null;

	function toggle() {
		setEnabled(!enabled);
		try {
			localStorage.setItem('ambientMode', String(!enabled));
		} catch {
			// Keep the in-memory preference when storage is disabled.
		}
	}

	return (
		<>
			{createPortal(
				<button
					type='button'
					className={`plyr__control plyr__controls__item ${styles.toggle}`}
					aria-label='Ambient mode'
					aria-pressed={enabled}
					onClick={toggle}
				>
					{enabled ? <TbBulb aria-hidden /> : <TbBulbOff aria-hidden />}
					<span className='plyr__tooltip' aria-hidden>
						Ambient mode
					</span>
				</button>,
				control,
			)}
			{enabled &&
				createPortal(
					<canvas
						ref={canvasRef}
						className={styles.glow}
						width={64}
						height={36}
					/>,
					layer,
				)}
		</>
	);
}
