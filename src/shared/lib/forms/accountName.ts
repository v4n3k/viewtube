import { z } from 'zod';

export function accountNameSchema(label: 'Login' | 'Name') {
	return z
		.string()
		.trim()
		.min(1, `${label} is required`)
		.refine(
			value => [...value].length <= 50,
			`${label} must be at most 50 characters`,
		);
}
