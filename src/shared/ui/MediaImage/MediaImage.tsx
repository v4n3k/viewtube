import type { Ref } from 'react';
import Image, { type ImageProps } from 'next/image';

type MediaImageProps = Omit<ImageProps, 'src'> & {
	ref?: Ref<HTMLImageElement>;
	src: string;
};

export function MediaImage({ src, alt, ...props }: MediaImageProps) {
	if (!src) return null;

	return (
		<Image
			{...props}
			src={src}
			alt={alt}
			unoptimized={props.unoptimized || !src.startsWith('/media/')}
		/>
	);
}
