import { PageTransition } from '@/shared/ui/PageTransition';
import { MyChannelsPage } from '@/pages/MyChannelsPage';

const MyChannels = () => {
	return (
		<PageTransition>
			<MyChannelsPage />
		</PageTransition>
	);
};

export default MyChannels;
