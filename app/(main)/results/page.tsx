import { SearchResultsPage } from '@/pages/SearchResultsPage';
import { PageTransition } from '@/shared/ui/PageTransition';

export default async function Results({
	searchParams,
}: {
	searchParams: Promise<{ search_query?: string | string[] }>;
}) {
	const { search_query } = await searchParams;
	const query =
		(Array.isArray(search_query) ? search_query[0] : search_query)?.trim() ??
		'';

	return (
		<PageTransition>
			<SearchResultsPage query={query} />
		</PageTransition>
	);
}
