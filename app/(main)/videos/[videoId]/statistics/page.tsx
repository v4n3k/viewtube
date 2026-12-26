import { PageTransition } from '@/shared/ui/PageTransition';
import { VideoStatisticsPage } from '@/pages/VideoStatisticsPage';

export default async function Page({
	params,
}: {
	params: Promise<{ videoId: string }>;
}) {
	const id = Number((await params).videoId);
	return (
		<PageTransition>
			<VideoStatisticsPage videoId={id} />
		</PageTransition>
	);
}
