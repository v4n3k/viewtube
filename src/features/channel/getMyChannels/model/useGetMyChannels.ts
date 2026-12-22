'use client';

import { getMyChannels } from '@/entities/channel/api';
import { useSession } from '@/entities/session';
import { keys } from '@/shared/api';
import { useQuery } from '@tanstack/react-query';

export function useGetMyChannels() {
	const { userId } = useSession();

	return useQuery({
		queryKey: keys.myChannels(userId),
		queryFn: ({ signal }) => getMyChannels(signal),
		enabled: !!userId,
		select: channels =>
			channels.map(channel => ({
				...channel,
				createdAt: new Date(channel.createdAt),
			})),
	});
}
