import { z } from 'zod';
import { accountNameSchema } from '@/shared/lib/forms/accountName';
import {
	imageFileSchema,
	optionalDescriptionSchema,
} from '@/shared/lib/forms/media';

export const createChannelFormSchema = z.object({
	name: accountNameSchema('Name'),
	description: optionalDescriptionSchema.default(''),
	avatarFile: imageFileSchema.nullable().default(null),
	bannerFile: imageFileSchema.nullable().default(null),
});
