import { VideoFeed } from '@/features/video/VideoFeed';
import { recommendations } from '@/entities/video/api/queries';
import { getQueryClient } from '@/shared/lib';
import { dehydrate, HydrationBoundary } from '@tanstack/react-query';
import styles from './HomePage.module.css';

export const HomePage = async () => {
	const queryClient = getQueryClient();

	await queryClient.prefetchInfiniteQuery(recommendations());

	return (
		<div className={styles.homePage}>
			<HydrationBoundary state={dehydrate(queryClient)}>
				<VideoFeed type='recommended' title='Recommended' />
			</HydrationBoundary>
		</div>
	);
};
