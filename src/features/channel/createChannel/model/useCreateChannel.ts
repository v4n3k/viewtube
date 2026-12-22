'use client';

import { useSession } from '@/entities/session';
import { PATH_GENERATORS } from '@/shared/config/routes';
import { createChannel as createChannelApi } from '@/entities/channel/api';
import { keys } from '@/shared/api';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { toast } from 'react-toastify';

export const useCreateChannel = () => {
	const router = useRouter();
	const client = useQueryClient();
	const { userId } = useSession();

	const mutation = useMutation({
		mutationFn: createChannelApi,

		onSuccess: async data => {
			await Promise.all([
				client.invalidateQueries({ queryKey: keys.session }),
				client.invalidateQueries({ queryKey: keys.myChannels(userId) }),
			]);
			router.push(PATH_GENERATORS.channel(data.id));

			toast.success('Channel created successfully');
		},
	});

	return {
		createChannel: mutation.mutate,
		isPending: mutation.isPending,
	};
};
