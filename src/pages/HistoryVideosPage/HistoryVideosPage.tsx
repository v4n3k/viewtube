import { ProtectedPage } from '@/features/auth/ProtectedPage';
import { VideoFeed } from '@/features/video/VideoFeed';

export const HistoryVideosPage = () => (
	<ProtectedPage>
		<VideoFeed type='history' title='History' />
	</ProtectedPage>
);
