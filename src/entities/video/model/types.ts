export type Visibility = 'public' | 'private';
export type ChannelVideoSort = 'new' | 'popular' | 'old';

interface VideoBase {
	id: number;
	title: string;
	description: string;
	previewUrl: string;
	accentColor: string;
	views: number;
	duration: number;
	visibility: Visibility;
}

export interface VideoCardDTO extends VideoBase {
	createdAt: string;
	channelId: number;
	channelName: string;
	channelAvatar: string | null;
}

export interface MyVideoDTO extends VideoCardDTO {
	likesCount: number;
	commentsCount: number;
}

export interface VideoDetailsDTO extends VideoBase {
	createdAt: string;
	videoUrl: string;
	allowComments: boolean;
	likesCount: number;
	isLiked: boolean;
	isDisliked: boolean;
	isSaved: boolean;
	channel: {
		id: number;
		name: string;
		avatarUrl: string | null;
		subscribersCount: number;
		isSubscribed: boolean;
	};
}

export type Video = Omit<VideoDetailsDTO, 'createdAt'> & { createdAt: Date };

export interface VideoActionParams {
	channelId: number;
	videoId: number;
}

export type VideoAction =
	| 'like'
	| 'dislike'
	| 'unlike'
	| 'undislike'
	| 'watchLater'
	| 'history'
	| 'visibility';

export type VideoActionHandler = (videoId: number) => void;

export type VisibilityHandler = (
	videoId: number,
	visibility: Visibility,
) => void;
