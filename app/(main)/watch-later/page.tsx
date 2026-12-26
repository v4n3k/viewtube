import { PageTransition } from '@/shared/ui/PageTransition';
import { SavedVideosPage } from '@/pages/SavedVideosPage';

const WatchLater = () => {
	return (
		<PageTransition>
			<SavedVideosPage />
		</PageTransition>
	);
};

export default WatchLater;
