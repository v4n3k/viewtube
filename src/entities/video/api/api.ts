import {
	http,
	upload,
	type PaginatedResponse,
	type PaginationParams,
} from '@/shared/api';
import type { StatsDataPoint } from '@/shared/lib/useChartTimeRange/types';
import { getVideoActionPath } from '../lib/url';
import type {
	ChannelVideoSort,
	VideoCardDTO,
	MyVideoDTO,
	VideoDetailsDTO,
	VideoActionParams,
	Visibility,
} from '../model';

export type VideoMetricType = 'like' | 'dislike' | 'view';
export interface GetVideoStatsParams {
	videoId: number;
	startDate: string;
	endDate: string;
	metricType: VideoMetricType;
	granularity: 'hour' | 'day';
}
export function getVideoStats(
	{ videoId, ...params }: GetVideoStatsParams,
	signal: AbortSignal,
) {
	return http.get<StatsDataPoint[]>('/videos/' + videoId + '/stats', {
		params,
		signal,
	});
}
// The guest's loopback address belongs to their own device. Keep the S3
// signature intact and let the invitation gateway forward the request.
function mediaUrl(url: string) {
	return process.env.NEXT_PUBLIC_API_URL === '/api' &&
		url?.startsWith('http://127.0.0.1:8333/')
		? url.replace('http://127.0.0.1:8333/', '/local-s3/')
		: url;
}

export async function getVideoById(videoId: number, signal?: AbortSignal) {
	const video = await http.get<VideoDetailsDTO>('/videos/' + videoId, {
		signal,
		cache: 'no-store',
	});
	return {
		...video,
		videoUrl: mediaUrl(video.videoUrl),
		previewUrl: mediaUrl(video.previewUrl),
	};
}

export function getPublicVideos(
	params: PaginationParams & { q?: string; literal?: number },
	signal?: AbortSignal,
) {
	return http.get<PaginatedResponse<VideoCardDTO>>('/videos', {
		params: { ...params },
		signal,
		cache: 'no-store',
	});
}

export function getFeed(
	feed: 'liked' | 'watchLater' | 'history' | 'subscribed' | 'videos',
	channelId: number,
	params: PaginationParams & { sort?: ChannelVideoSort },
	signal: AbortSignal,
) {
	return http.get<PaginatedResponse<VideoCardDTO>>(
		'/channels/' + channelId + '/' + feed,
		{ params: { ...params }, signal },
	);
}

export async function getMyVideos(
	channelId: number,
	params: PaginationParams,
	signal: AbortSignal,
) {
	const page = await http.get<PaginatedResponse<MyVideoDTO>>(
		'/channels/' + channelId + '/my-videos',
		{ params: { ...params }, signal },
	);
	return {
		...page,
		items: page.items.map(video => ({
			...video,
			previewUrl: mediaUrl(video.previewUrl),
		})),
	};
}

export const likeVideo = (p: VideoActionParams) =>
	http.post(getVideoActionPath(p, 'like'));

export const unlikeVideo = (p: VideoActionParams) =>
	http.delete(getVideoActionPath(p, 'unlike'));

export const dislikeVideo = (p: VideoActionParams) =>
	http.post(getVideoActionPath(p, 'dislike'));

export const undislikeVideo = (p: VideoActionParams) =>
	http.delete(getVideoActionPath(p, 'undislike'));

export const addVideoToWatchLater = (p: VideoActionParams) =>
	http.post(getVideoActionPath(p, 'watchLater'));

export const deleteVideoFromWatchLater = (p: VideoActionParams) =>
	http.delete(getVideoActionPath(p, 'watchLater'));

export const addVideoToHistory = (p: VideoActionParams) =>
	http.post(getVideoActionPath(p, 'history'));

export const toggleVisibility = (
	p: VideoActionParams,
	visibility: Visibility,
) => http.patch(getVideoActionPath(p, 'visibility'), { visibility });

export const deleteVideo = (id: number) => http.delete('/videos/' + id);

export function uploadVideo(
	channelId: number,
	form: FormData,
	signal: AbortSignal,
	onProgress: (percent: number) => void,
) {
	return upload<{ id: number; accentColor: string }>(
		'/channels/' + channelId + '/videos/upload',
		form,
		signal,
		onProgress,
	);
}
