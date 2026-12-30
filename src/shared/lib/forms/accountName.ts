import { z } from 'zod';

export const ACCOUNT_NAME_MAX_LENGTH = 50;

export function accountNameSchema(label: 'Login' | 'Name') {
	return z
		.string()
		.trim()
		.min(1, `${label} is required`)
		.refine(
			value => [...value].length <= ACCOUNT_NAME_MAX_LENGTH,
			`${label} must be at most ${ACCOUNT_NAME_MAX_LENGTH} characters`,
		);
}
