import clsx from 'clsx';
import type { ImageProps } from 'next/image';
import { MediaImage } from '../MediaImage';
import styles from './Avatar.module.css';

interface AvatarProps extends Omit<ImageProps, 'alt' | 'src' | 'unoptimized'> {
	src: string;
	alt?: string;
	size?: 'sm' | 'md' | 'lg' | 'xl' | '2xl';
	shape?: 'circle' | 'square';
}

const widths = { sm: 30, md: 36, lg: 40, xl: 50, '2xl': 160 };

export const Avatar = ({
	className,
	src,
	alt,
	size = 'md',
	shape = 'circle',
	...props
}: AvatarProps) => {
	return (
		<MediaImage
			width={widths[size]}
			height={widths[size]}
			style={{ height: 'auto' }}
			className={clsx(
				styles.avatar,
				styles[`size-${size}`],
				styles[shape],
				className,
			)}
			src={
				src ||
				'https://storage.yandexcloud.net/viewtube/images/uploaded-image.jpg'
			}
			alt={alt || 'avatar'}
			{...props}
		/>
	);
};
