import { ProtectedPage } from '@/features/auth/ProtectedPage';
import { VideoFeed } from '@/features/video/VideoFeed';

export const SubscriptionsPage = () => (
	<ProtectedPage>
		<VideoFeed type='subscribed' title='Subscriptions' />
	</ProtectedPage>
);
