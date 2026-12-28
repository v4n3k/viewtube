import type { QueryClient } from '@tanstack/react-query';
import { keys } from './keys';
import type { Session } from './types';

export function getCachedSession(client: QueryClient) {
	return client.getQueryData<Session | null>(keys.session);
}
