import { VideoStatisticsPage } from '@/pages/VideoStatisticsPage';

export default async function Page({
	params,
}: {
	params: Promise<{ videoId: string }>;
}) {
	const id = Number((await params).videoId);
	return <VideoStatisticsPage videoId={id} />;
}
