import { ProtectedPage } from '@/features/auth/ProtectedPage';
import { UploadVideoForm } from '@/features/video/uploadVideo';

export const UploadVideoPage = () => (
	<ProtectedPage>
		<UploadVideoForm />
	</ProtectedPage>
);
