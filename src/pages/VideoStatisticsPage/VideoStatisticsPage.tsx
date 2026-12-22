import { ProtectedPage } from '@/features/auth/ProtectedPage';
import { VideoStatsChart } from '@/widgets/video';
import styles from './VideoStatisticsPage.module.css';

export const VideoStatisticsPage = ({ videoId }: { videoId: number }) => (
	<ProtectedPage>
		<div className={styles.page}>
			<VideoStatsChart videoId={videoId} />
		</div>
	</ProtectedPage>
);
