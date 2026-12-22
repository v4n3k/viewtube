import { VideoWidget } from '@/widgets/video/VideoWidget/VideoWidget';
import styles from './WatchPage.module.css';

export const WatchPage = ({ videoId }: { videoId: number }) => {
	return (
		<div className={styles.page}>
			<VideoWidget videoId={videoId} />
		</div>
	);
};
