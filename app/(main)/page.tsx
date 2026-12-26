import { PageTransition } from '@/shared/ui/PageTransition';
import { HomePage } from '@/pages/HomePage';

export default function Home() {
	return (
		<PageTransition>
			<HomePage />
		</PageTransition>
	);
}
