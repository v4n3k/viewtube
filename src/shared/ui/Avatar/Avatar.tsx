'use client';

import clsx from 'clsx';
import type { ImageProps } from 'next/image';
import {
	useEffect,
	useImperativeHandle,
	useRef,
	useState,
	type Ref,
} from 'react';
import { MediaImage } from '../MediaImage';
import { channelPlaceholder } from './channelPlaceholder';
import styles from './Avatar.module.css';

interface AvatarProps extends Omit<ImageProps, 'alt' | 'src' | 'unoptimized'> {
	ref?: Ref<HTMLImageElement>;
	src: string | null;
	channelId: number;
	channelName?: string;
	alt?: string;
	size?: 'sm' | 'md' | 'lg' | 'xl' | '2xl';
	shape?: 'circle' | 'square';
}

const widths = { sm: 30, md: 36, lg: 40, xl: 50, '2xl': 160 };
const thumbnailTimeout = 5000;

export const Avatar = ({
	ref,
	className,
	src,
	channelId,
	channelName,
	alt,
	size = 'md',
	shape = 'circle',
	...props
}: AvatarProps) => {
	const image = useRef<HTMLImageElement>(null);
	useImperativeHandle(ref, () => image.current!);
	const [failed, setFailed] = useState<string>();
	const original = !!src && failed === src;

	useEffect(() => {
		const img = image.current;
		if (!img || !src?.startsWith('/media/avatars/') || original) return;
		if (img.complete && img.naturalWidth) return;

		// Lazy images may wait offscreen indefinitely. Only time visible requests.
		let timer: number | undefined;
		const observer = new IntersectionObserver(([entry]) => {
			window.clearTimeout(timer);
			if (entry.isIntersecting) {
				timer = window.setTimeout(() => {
					if (!img.naturalWidth) setFailed(src);
				}, thumbnailTimeout);
			}
		});
		function stop() {
			observer.disconnect();
			window.clearTimeout(timer);
		}
		observer.observe(img);
		img.addEventListener('load', stop);
		return () => {
			stop();
			img.removeEventListener('load', stop);
		};
	}, [src, original]);

	return (
		<MediaImage
			key={original ? 'original' : 'thumbnail'}
			ref={image}
			width={widths[size]}
			height={widths[size]}
			style={{ height: 'auto' }}
			className={clsx(
				styles.avatar,
				styles[`size-${size}`],
				styles[shape],
				className,
			)}
			src={src || channelPlaceholder(channelId, channelName)}
			alt={alt || 'avatar'}
			{...props}
			unoptimized={original}
			onError={
				!original && src?.startsWith('/media/avatars/')
					? () => setFailed(src)
					: props.onError
			}
		/>
	);
};
