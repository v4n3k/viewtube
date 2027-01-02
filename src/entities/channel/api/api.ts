import {
	http,
	type PaginatedResponse,
	type PaginationParams,
} from '@/shared/api';
import type { ChannelDTO, ChannelDetailsDTO, Subscription } from '../model';

export const getChannel = (id: number, signal?: AbortSignal) =>
	http.get<ChannelDetailsDTO>('/channels/' + id, { signal });

export const getMyChannels = (signal: AbortSignal) =>
	http.get<ChannelDTO[]>('/me/channels', { signal });

type ChannelResult = Pick<
	ChannelDTO,
	'id' | 'name' | 'avatarUrl' | 'subscribersCount'
>;

export const searchChannels = (
	params: PaginationParams & { q: string; literal?: number },
	signal: AbortSignal,
) =>
	http.get<PaginatedResponse<ChannelResult>>('/channels', {
		params: { ...params },
		signal,
	});

export const subscribeToChannel = (body: {
	subscriberChannelId: number;
	subscribeToChannelId: number;
}) => http.post<Subscription>('/subscriptions', body);

export const unsubscribeFromChannel = (body: {
	subscriberChannelId: number;
	unsubscribeFromChannelId: number;
}) => http.delete('/subscriptions', body);

export const createChannel = (channel: FormData) =>
	http.post<{ id: number }>('/channels', channel);

export const selectChannel = (id: number) =>
	http.post<{ id: number }>('/channels/select/' + id);

export const deleteChannel = (id: number) => http.delete('/channels/' + id);
