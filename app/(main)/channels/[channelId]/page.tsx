import { PageTransition } from '@/shared/ui/PageTransition';
import { ChannelPage } from '@/pages/ChannelPage';

export default async function Page({
	params,
}: {
	params: Promise<{ channelId: string }>;
}) {
	const channelId = Number((await params).channelId);

	return (
		<PageTransition>
			<ChannelPage channelId={channelId} />
		</PageTransition>
	);
}
