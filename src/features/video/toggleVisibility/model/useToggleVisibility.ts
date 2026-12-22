'use client';

import { errors } from '@/shared/lib/errors';
import { useSession, requireChannel } from '@/entities/session';
import { toggleVisibility } from '@/entities/video/api';
import { refreshCatalog } from '@/entities/video/api/queries';
import type { MyVideoDTO, Visibility } from '@/entities/video/model';
import { keys, type PaginatedResponse } from '@/shared/api';
import {
	type InfiniteData,
	useMutation,
	useQueryClient,
} from '@tanstack/react-query';
import { toast } from 'react-toastify';

type Cache = InfiniteData<PaginatedResponse<MyVideoDTO>>;

interface Change {
	videoId: number;
	visibility: Visibility;
}

export function useToggleVisibility() {
	const { channelId } = useSession();
	const client = useQueryClient();
	const queryKey = keys.feed('my-videos', channelId);

	const mutation = useMutation({
		mutationFn: ({ videoId, visibility }: Change) =>
			toggleVisibility(
				{ videoId, channelId: requireChannel(channelId) },
				visibility,
			),

		onMutate: async ({ videoId, visibility }) => {
			await client.cancelQueries({ queryKey });

			const previous = client.getQueryData<Cache>(queryKey);
			client.setQueryData<Cache>(
				queryKey,
				old =>
					old && {
						...old,
						pages: old.pages.map(page => ({
							...page,
							items: page.items.map(item =>
								item.id === videoId ? { ...item, visibility } : item,
							),
						})),
					},
			);
			return { previous, queryKey };
		},

		onError: (_, __, context) => {
			if (context?.previous)
				client.setQueryData(context.queryKey, context.previous);
			toast.error(errors.visibility);
		},

		onSuccess: (_, { videoId, visibility }) =>
			refreshCatalog(client, {
				channelId: requireChannel(channelId),
				videoId,
				kind: visibility === 'public' ? 'publish' : 'hide',
			}),
	});

	return { isPending: mutation.isPending, toggleVisibility: mutation.mutate };
}
