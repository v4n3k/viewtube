import { isWatchVideoPath } from '@/shared/config/routes';

export function returnFromVideo(pathname: string | null) {
	return isWatchVideoPath(pathname) ? ['close-video'] : undefined;
}

export const videoTransition = (id: number) => ({
	name: `video-${id}`,
	default: 'none',
	share: {
		'open-video': 'video-expand',
		'close-video': 'video-collapse',
		default: 'none',
	},
});
