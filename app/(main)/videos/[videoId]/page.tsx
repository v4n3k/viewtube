import { PageTransition } from '@/shared/ui/PageTransition';
import { WatchPage } from '@/pages/WatchPage';

export default async function Page({
	params,
}: {
	params: Promise<{ videoId: string }>;
}) {
	const id = Number((await params).videoId);

	return (
		<PageTransition>
			<WatchPage key={id} videoId={id} />
		</PageTransition>
	);
}
