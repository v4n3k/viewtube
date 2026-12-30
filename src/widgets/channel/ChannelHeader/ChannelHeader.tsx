'use client';

import type { ChannelDetailsDTO } from '@/entities/channel/model';
import { ChannelBanner } from '@/entities/channel/ui';
import { useSession } from '@/entities/session';
import { useGetChannel } from '@/features/channel/getChannel';
import { useRequireChannel } from '@/features/auth/useRequireChannel';
import { SubscribeToChannelButton } from '@/features/channel/subscribeToChannel';
import { PATH_GENERATORS } from '@/shared/config/routes';
import { avatarTransition } from '@/shared/lib/avatarTransition';
import { errors, loadError } from '@/shared/lib/errors';
import { useConsumeTransitionImage } from '@/shared/lib/transitionImage';
import {
	Avatar,
	ButtonLink,
	CircularLoader,
	Divider,
	ErrorState,
	ExpandableText,
	Show,
} from '@/shared/ui';
import { EditIcon, SwitchIcon } from '@/shared/ui/icons';
import { ViewTransition } from 'react';
import styles from './ChannelHeader.module.css';

const ICON_SIZE = 16;

function ChannelHeaderAvatar({ src, name }: { src?: string; name?: string }) {
	return (
		<ViewTransition {...avatarTransition(name)}>
			<Avatar size='2xl' src={src ?? null} loading='eager' />
		</ViewTransition>
	);
}

function ChannelHeaderError({
	failure,
	refetch,
	isFetching,
}: ReturnType<typeof useGetChannel>) {
	if (!failure) return <ErrorState message={errors.channelUnavailable} />;

	return (
		<ErrorState
			message={
				failure === 'session' ? errors.sessionCheck : loadError('channel')
			}
			onRetry={() => refetch()}
			isRetrying={isFetching}
		/>
	);
}

export function ChannelHeader({ channelId }: { channelId: number }) {
	const avatar = useConsumeTransitionImage(PATH_GENERATORS.channel(channelId));
	const viewer = useSession();
	const query = useGetChannel(channelId, viewer);
	const channel = query.data;

	if (!channel && !query.isLoading) return <ChannelHeaderError {...query} />;
	if (!channel && !avatar?.src) return <CircularLoader onFullScreen />;

	// Keep the same transition target mounted when the skeleton resolves.
	return (
		<>
			<header className={styles.container} aria-busy={!channel}>
				{channel ? (
					<ChannelBanner url={channel.bannerUrl} />
				) : (
					<div className={styles.bannerSkeleton} />
				)}
				<div className={styles.channelInfo}>
					<ChannelHeaderAvatar
						src={channel ? channel.avatarUrl : avatar?.src}
						name={avatar?.name}
					/>
					{channel ? (
						<ChannelInfo channel={channel} viewerChannelId={viewer.channelId} />
					) : (
						<div className={styles.infoSkeleton} />
					)}
				</div>
			</header>
			{channel && <Divider />}
		</>
	);
}

function ChannelInfo({
	channel,
	viewerChannelId,
}: {
	channel: ChannelDetailsDTO;
	viewerChannelId: number | null;
}) {
	const {
		id: channelId,
		name,
		description,
		subscribersCount,
		videosCount,
		isSubscribed,
	} = channel;

	const isOwner = channelId === viewerChannelId;
	const { onRequestChannel, channelRequiredModal } = useRequireChannel();

	return (
		<div className={styles.info}>
			<h2 className={styles.name}>{name}</h2>
			<div className={styles.stats}>
				<span>{subscribersCount} subscribers</span>
				<span>•</span>
				<span>{videosCount} videos</span>
			</div>
			<ExpandableText maxLines={2}>{description}</ExpandableText>

			{channelRequiredModal}
			<Show when={!isOwner}>
				<SubscribeToChannelButton
					onRequestChannel={onRequestChannel}
					isSubscribed={isSubscribed}
					subscribedToChannelId={channelId}
				/>
			</Show>

			<Show when={isOwner}>
				<div className={styles.channelActions}>
					<ButtonLink href={PATH_GENERATORS.myChannels()}>
						<SwitchIcon size={ICON_SIZE} />
						Switch Channel
					</ButtonLink>
					<ButtonLink
						background='outlined'
						variant='secondary'
						href={PATH_GENERATORS.editChannel(channelId)}
					>
						<EditIcon size={ICON_SIZE} />
						Edit Channel
					</ButtonLink>
				</div>
			</Show>
		</div>
	);
}
