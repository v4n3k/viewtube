import { ProtectedPage } from '@/features/auth/ProtectedPage';
import { MyVideosManager } from '@/widgets/video';

export const MyVideosPage = () => (
	<ProtectedPage>
		<MyVideosManager />
	</ProtectedPage>
);
