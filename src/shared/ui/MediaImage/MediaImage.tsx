import Image, { type ImageProps } from 'next/image';

type MediaImageProps = Omit<ImageProps, 'src' | 'unoptimized'> & {
	src: string;
};

export function MediaImage({ src, alt, ...props }: MediaImageProps) {
	if (!src) return null;

	return (
		<Image
			{...props}
			src={src}
			alt={alt}
			unoptimized={!src.startsWith('/media/')}
		/>
	);
}
