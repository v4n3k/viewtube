import { PageTransition } from '@/shared/ui/PageTransition';
import { MyVideosPage } from '@/pages/MyVideosPage';

const MyVideos = () => {
	return (
		<PageTransition>
			<MyVideosPage />
		</PageTransition>
	);
};

export default MyVideos;
