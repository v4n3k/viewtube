'use client';

import { http } from '@/shared/api';
import { useMutation, useQueryClient } from '@tanstack/react-query';

export function useSignOut() {
	const client = useQueryClient();

	return useMutation({
		mutationFn: () => http.post('/auth/sign_out'),
		onSuccess: () => {
			client.clear();
			window.location.replace('/');
		},
	});
}
