'use client';

import { errors } from '@/shared/lib/errors';
import { PATH_GENERATORS } from '@/shared/config/routes';
import { keys } from '@/shared/api';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { toast } from 'react-toastify';
import { signIn as signInApi } from '../api';

export const useSignIn = () => {
	const client = useQueryClient();
	const router = useRouter();

	return useMutation({
		mutationFn: signInApi,
		meta: { skipSessionRefresh: true },

		onSuccess: data => {
			client.clear();
			client.setQueryData(keys.session, data);

			router.replace(PATH_GENERATORS.home());

			toast.success('You have been signed in successfully!');
		},

		onError: () => {
			toast.error(errors.signIn);
		},
	});
};
