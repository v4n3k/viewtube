import { z } from 'zod';
import { imageFileSchema, descriptionSchema } from '@/shared/lib/forms/media';

export const createChannelFormSchema = z.object({
	name: z
		.string()
		.trim()
		.min(1, 'Name is required')
		.max(100, 'Name must be at most 100 characters'),
	description: descriptionSchema,
	avatarFile: imageFileSchema,
	bannerFile: imageFileSchema,
});
