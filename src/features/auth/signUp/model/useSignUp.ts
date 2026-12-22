'use client';

import { errors } from '@/shared/lib/errors';
import { useMutation } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import { signUp as signUpApi } from '../api/api';

export const useSignUp = () => {
	return useMutation({
		mutationFn: signUpApi,

		onSuccess: () => {
			toast.success('You have been signed up successfully!');
		},

		onError: () => {
			toast.error(errors.signUp);
		},
	});
};
