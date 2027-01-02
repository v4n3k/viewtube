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
export function getVideoById(videoId: number, signal?: AbortSignal) {
	return http.get<VideoDetailsDTO>('/videos/' + videoId, {
		signal,
		cache: 'no-store',
	});
}

export function getRecommendedVideos(
	params: PaginationParams,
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

export function getMyVideos(
	channelId: number,
	params: PaginationParams,
	signal: AbortSignal,
) {
	return http.get<PaginatedResponse<MyVideoDTO>>(
		'/channels/' + channelId + '/my-videos',
		{ params: { ...params }, signal },
	);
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
