'use client';

import { useSession, requireChannel } from '@/entities/session';
import { deleteVideo } from '@/entities/video/api';
import { refreshCatalog } from '@/entities/video/api/queries';
import { keys } from '@/shared/api';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-toastify';

export function useDeleteVideo() {
	const { channelId } = useSession();
	const client = useQueryClient();

	const mutation = useMutation({
		mutationFn: deleteVideo,
		onSuccess: async (_, id) => {
			for (const queryKey of [
				keys.video(id),
				keys.comments(id),
				keys.stats(id),
			]) {
				client.removeQueries({ queryKey });
			}

			await refreshCatalog(client, {
				channelId: requireChannel(channelId),
				videoId: id,
				kind: 'delete',
			});
			toast.success('Video deleted successfully');
		},
	});

	return { isPending: mutation.isPending, deleteVideo: mutation.mutate };
}
