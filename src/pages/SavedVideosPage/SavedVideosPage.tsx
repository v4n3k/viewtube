import { ProtectedPage } from '@/features/auth/ProtectedPage';
import { VideoFeed } from '@/features/video/VideoFeed';

export const SavedVideosPage = () => (
	<ProtectedPage>
		<VideoFeed type='watchLater' title='Watch later' />
	</ProtectedPage>
);
