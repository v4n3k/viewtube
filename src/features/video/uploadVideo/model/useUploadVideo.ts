'use client';

import { useSession, requireChannel } from '@/entities/session';
import { PATH_GENERATORS } from '@/shared/config/routes';
import { uploadVideo } from '@/entities/video/api';
import { refreshCatalog } from '@/entities/video/api/queries';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { toast } from 'react-toastify';

export function useUploadVideo() {
	const router = useRouter();
	const client = useQueryClient();
	const { channelId } = useSession();
	const controller = useRef<AbortController | null>(null);

	useEffect(() => () => controller.current?.abort(), []);

	const [progress, setProgress] = useState(0);

	const mutation = useMutation({
		mutationFn: ({ form, owner }: { form: FormData; owner: number }) => {
			setProgress(0);
			controller.current = new AbortController();

			return uploadVideo(owner, form, controller.current.signal, setProgress);
		},

		onSuccess: async (_, { owner }) => {
			await refreshCatalog(client, {
				channelId: owner,
				kind: 'upload',
			});
			toast.success('Video uploaded successfully');
			router.push(PATH_GENERATORS.myVideos());
		},

		onError: error => {
			if (error.name !== 'AbortError') toast.error(error.message);
		},

		onSettled: () => {
			controller.current = null;
		},
	});
	return {
		isPending: mutation.isPending,
		progress,
		cancel: () => controller.current?.abort(),
		uploadVideo: (form: FormData) =>
			mutation.mutate({ form, owner: requireChannel(channelId) }),
	};
}
