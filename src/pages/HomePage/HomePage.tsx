import { VideoFeed } from '@/features/video/VideoFeed';
import { recommendations } from '@/entities/video/api/queries';
import { getQueryClient } from '@/shared/lib';
import { TimeProvider } from '@/shared/lib/time';
import { dehydrate, HydrationBoundary } from '@tanstack/react-query';
import styles from './HomePage.module.css';

async function loadRecommendations() {
	const queryClient = getQueryClient();

	await queryClient.prefetchInfiniteQuery(recommendations());

	return { state: dehydrate(queryClient), initialNow: Date.now() };
}

export const HomePage = async () => {
	const { state, initialNow } = await loadRecommendations();

	return (
		<div className={styles.homePage}>
			<HydrationBoundary state={state}>
				<TimeProvider initialNow={initialNow}>
					<VideoFeed type='recommended' title='Recommended' />
				</TimeProvider>
			</HydrationBoundary>
		</div>
	);
};
