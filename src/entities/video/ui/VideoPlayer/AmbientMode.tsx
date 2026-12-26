'use client';

import { useThemeStore } from '@/shared/lib/theme';
import { useAfterPaint } from '@/shared/lib/useAfterPaint';
import { useContext, useEffect, useRef, useState } from 'react';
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
	video: HTMLVideoElement;
	previewUrl?: string;
}

export function AmbientMode({ video, previewUrl }: AmbientModeProps) {
	const { layer, container } = useContext(AmbientLayerContext);
	const dark = useThemeStore(state => state.theme === 'dark');
	const [enabled, setEnabled] = useState(getPreference);
	const showGlow = useAfterPaint(dark && enabled && !!layer);
	const canvasRef = useRef<HTMLCanvasElement>(null);

	useEffect(() => {
		const canvas = canvasRef.current;
		if (canvas && container && showGlow)
			return startAmbientMode(video, canvas, container, previewUrl);
	}, [video, layer, container, showGlow, previewUrl]);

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
			<button
				type='button'
				aria-label='Ambient mode'
				title='Ambient mode'
				aria-pressed={enabled}
				onClick={toggle}
			>
				{enabled ? <TbBulb aria-hidden /> : <TbBulbOff aria-hidden />}
			</button>
			{showGlow &&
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
