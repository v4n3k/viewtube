import { HttpError, keys } from '@/shared/api';
import { MutationCache, QueryCache, QueryClient } from '@tanstack/react-query';
import { toast } from 'react-toastify';

let browserQueryClient: QueryClient | undefined;

export function createQueryClient() {
	function refreshSession(error: unknown) {
		if (!(error instanceof HttpError)) return;
		if (error.status === 401) {
			// The API has confirmed that the session is no longer valid.
			void client.cancelQueries({ queryKey: keys.session });
			client.setQueryData(keys.session, null);
		} else if (error.status === 403) {
			void client.invalidateQueries({ queryKey: keys.session });
		}
	}

	const client = new QueryClient({
		queryCache: new QueryCache({
			onError(error, query) {
				if (query.queryKey[0] !== keys.session[0]) refreshSession(error);
			},
		}),
		mutationCache: new MutationCache({
			onError(error, _variables, _context, mutation) {
				if (!mutation.options.meta?.skipSessionRefresh) refreshSession(error);
				if (!mutation.options.onError && error.name !== 'AbortError')
					toast.error(error.message);
			},
		}),
		defaultOptions: {
			queries: {
				staleTime: 60000,
				refetchOnWindowFocus: false,
				retry: (count, error) =>
					count < 1 && (!(error instanceof HttpError) || error.status >= 500),
			},
		},
	});
	return client;
}
export function getQueryClient() {
	if (typeof window === 'undefined') return createQueryClient();
	return (browserQueryClient ??= createQueryClient());
}
