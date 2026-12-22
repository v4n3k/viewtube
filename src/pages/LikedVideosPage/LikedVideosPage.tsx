import { ProtectedPage } from '@/features/auth/ProtectedPage';
import { VideoFeed } from '@/features/video/VideoFeed';

export const LikedVideosPage = () => (
	<ProtectedPage>
		<VideoFeed type='liked' title='Liked' />
	</ProtectedPage>
);
