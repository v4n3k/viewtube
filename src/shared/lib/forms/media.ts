import { z } from 'zod';

export const DESCRIPTION_MAX_LENGTH = 1000;

export const imageFileSchema = z
	.file({ error: 'Image is required' })
	.mime(
		['image/jpeg', 'image/png', 'image/webp', 'image/gif'],
		'Invalid image format',
	)
	.max(15 * 1024 * 1024, 'Image must be up to 15 MB');
export const optionalDescriptionSchema = z
	.string()
	.trim()
	.max(
		DESCRIPTION_MAX_LENGTH,
		`Description must be at most ${DESCRIPTION_MAX_LENGTH} characters`,
	);
export const descriptionSchema = optionalDescriptionSchema.min(
	1,
	'Description is required',
);
