import { WatchPage } from '@/pages/WatchPage';
import { PageTransition } from '@/shared/ui/PageTransition';

export default async function Page({
	params,
}: {
	params: Promise<{ videoId: string }>;
}) {
	const videoId = Number((await params).videoId);

	return (
		<PageTransition>
			<WatchPage key={videoId} videoId={videoId} />
		</PageTransition>
	);
}
