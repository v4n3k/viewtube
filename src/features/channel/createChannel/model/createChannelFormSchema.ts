import { z } from 'zod';
import { accountNameSchema } from '@/shared/lib/forms/accountName';
import { imageFileSchema, descriptionSchema } from '@/shared/lib/forms/media';

export const createChannelFormSchema = z.object({
	name: accountNameSchema('Name'),
	description: descriptionSchema,
	avatarFile: imageFileSchema,
	bannerFile: imageFileSchema,
});
