import { ProtectedPage } from '@/features/auth/ProtectedPage';
import { CreateChannelForm } from '@/features/channel/createChannel';

export const CreateChannelPage = () => (
	<ProtectedPage needsChannel={false}>
		<CreateChannelForm />
	</ProtectedPage>
);
