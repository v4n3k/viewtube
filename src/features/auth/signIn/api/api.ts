import { http } from '@/shared/api';
import type { SignInCredentials, SignInResponse } from '../model/types';
export const signIn = (credentials: SignInCredentials) =>
	http.post<SignInResponse>('/auth/sign_in', credentials);
