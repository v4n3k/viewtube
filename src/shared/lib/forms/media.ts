import { z } from 'zod';

export const imageFileSchema = z
	.file({ error: 'Image is required' })
	.mime(
		['image/jpeg', 'image/png', 'image/webp', 'image/gif'],
		'Invalid image format',
	)
	.max(15 * 1024 * 1024, 'Image must be up to 15 MB');
export const descriptionSchema = z
	.string()
	.trim()
	.min(1, 'Description is required')
	.max(1000, 'Description must be at most 1000 characters');
