import { ProtectedPage } from '@/features/auth/ProtectedPage';
import { MyChannelsManager } from '@/widgets/channel/MyChannelsManager';

export const MyChannelsPage = () => (
	<ProtectedPage needsChannel={false}>
		<MyChannelsManager />
	</ProtectedPage>
);
