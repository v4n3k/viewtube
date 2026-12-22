import { z } from 'zod';

export const signInSchema = z.object({
	login: z.string().trim().min(1, 'Login is required').max(255),
	password: z.string().min(6, 'Password must be at least 6 characters'),
});

export type SignInCredentials = z.infer<typeof signInSchema>;

export type { Session as SignInResponse } from '@/entities/session';
