import { VideoFeed } from '@/features/video/VideoFeed';
import { ChannelHeader } from '@/widgets/channel/ChannelHeader';
import styles from './ChannelPage.module.css';

export const ChannelPage = ({ channelId }: { channelId: number }) => {
	return (
		<div className={styles.channelPage}>
			<ChannelHeader channelId={channelId} />
			<VideoFeed type='videos' channelId={channelId} />
		</div>
	);
};
