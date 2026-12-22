import clsx from 'clsx';
import Image, { type ImageProps } from 'next/image';
import styles from './Avatar.module.css';

interface AvatarProps extends Omit<ImageProps, 'alt' | 'src'> {
	src: string;
	alt?: string;
	size?: 'sm' | 'md' | 'lg' | 'xl' | '2xl';
	shape?: 'circle' | 'square';
}

export const Avatar = ({
	className,
	src,
	alt,
	size = 'md',
	shape = 'circle',
	...props
}: AvatarProps) => {
	return (
		<Image
			width={160}
			height={160}
			unoptimized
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
