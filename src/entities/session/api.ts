import { http, type Session } from '@/shared/api';

export const getSession = (
	options: Pick<RequestInit, 'headers' | 'signal'> = {},
) =>
	http.get<Session | null>('/auth/check_token', {
		...options,
		cache: 'no-store',
	});

export function requireChannel(channelId: number | null) {
	if (!channelId) throw new Error('Choose a channel first');
	return channelId;
}
