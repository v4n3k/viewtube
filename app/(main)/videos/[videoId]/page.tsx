import { WatchPage } from '@/pages/WatchPage';

export default async function Page({
	params,
}: {
	params: Promise<{ videoId: string }>;
}) {
	const id = Number((await params).videoId);

	return <WatchPage videoId={id} />;
}
