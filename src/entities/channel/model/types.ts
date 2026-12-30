export interface ChannelDTO {
	id: number;
	name: string;
	description: string;
	avatarUrl: string | null;
	bannerUrl: string | null;
	subscribersCount: number;
	videosCount: number;
	createdAt: string;
}

export interface ChannelDetailsDTO extends ChannelDTO {
	isSubscribed: boolean;
}

export type Channel = Omit<ChannelDTO, 'createdAt'> & { createdAt: Date };

export interface Subscription {
	subscriberChannelId: number;
	subscribedToChannelId: number;
	createdAt: string;
}
