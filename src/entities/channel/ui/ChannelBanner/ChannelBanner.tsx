import { MediaImage } from '@/shared/ui';
import styles from './ChannelBanner.module.css';

interface ChannelBannerProps {
	url: string;
}

export const ChannelBanner = ({ url }: ChannelBannerProps) => {
	return (
		<MediaImage
			width={1200}
			height={204}
			style={{ height: 'auto' }}
			sizes='100vw'
			className={styles.channelBanner}
			src={url}
			alt='Channel banner'
		/>
	);
};
