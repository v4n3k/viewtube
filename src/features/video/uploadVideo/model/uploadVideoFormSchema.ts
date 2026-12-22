import { z } from 'zod';
import { imageFileSchema, descriptionSchema } from '@/shared/lib/forms/media';
const ACCEPTED_VIDEO_TYPES = [
	'video/mp4',
	'video/avi',
	'video/x-msvideo',
	'video/quicktime',
	'video/x-ms-wmv',
	'video/mov',
	'video/wmv',
	'video/webm',
];
export const uploadVideoFormSchema = z.object({
	title: z
		.string()
		.trim()
		.min(1, 'Title is required')
		.max(100, 'Title must be at most 100 characters'),
	description: descriptionSchema,
	videoFile: z
		.file({ error: 'Video file is required' })
		.mime(ACCEPTED_VIDEO_TYPES, 'Invalid video format')
		.max(800 * 1024 * 1024, 'Video must be up to 800 MB'),
	previewFile: imageFileSchema,
});
export type UploadVideoFormValues = z.infer<typeof uploadVideoFormSchema>;
