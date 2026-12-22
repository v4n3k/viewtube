import Image from 'next/image';
import styles from './ChannelBanner.module.css';

interface ChannelBannerProps {
	url: string;
}

export const ChannelBanner = ({ url }: ChannelBannerProps) => {
	return (
		<Image
			width={1200}
			height={204}
			style={{ height: 'auto' }}
			unoptimized
			className={styles.channelBanner}
			src={url}
			alt='Channel banner'
		/>
	);
};
