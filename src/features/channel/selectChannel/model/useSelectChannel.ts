'use client';

import { selectChannel } from '@/entities/channel/api';
import { keys } from '@/shared/api';
import { useMutation, useQueryClient } from '@tanstack/react-query';

export function useSelectChannel() {
	const client = useQueryClient();

	const mutation = useMutation({
		mutationFn: selectChannel,
		onSuccess: () => client.invalidateQueries({ queryKey: keys.session }),
	});

	return { isPending: mutation.isPending, selectChannel: mutation.mutate };
}
