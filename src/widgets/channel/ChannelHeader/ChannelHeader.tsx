'use client';

import { errors, loadError } from '@/shared/lib/errors';
import { useSession } from '@/entities/session';
import { HttpError } from '@/shared/api';
import { PATH_GENERATORS } from '@/shared/config/routes';
import { ChannelBanner } from '@/entities/channel/ui';
import { useGetChannel } from '@/features/channel/getChannel';
import { SubscribeToChannelButton } from '@/features/channel/subscribeToChannel';
import {
	Avatar,
	Button,
	CircularLoader,
	Divider,
	ErrorState,
	ExpandableText,
	Show,
} from '@/shared/ui';
import { EditIcon, SwitchIcon } from '@/shared/ui/icons';
import { useRouter } from 'next/navigation';
import styles from './ChannelHeader.module.css';

const ICON_SIZE = 16;

export const ChannelHeader = ({
	channelId: paramsChannelId,
}: {
	channelId: number;
}) => {
	const router = useRouter();

	const viewer = useSession();
	const { channelId } = viewer;

	const {
		data: channel,
		isLoading,
		isFetching,
		isError,
		error,
		refetch,
	} = useGetChannel(paramsChannelId, viewer);

	if (
		isError &&
		!channel &&
		!(error instanceof HttpError && error.status === 404)
	)
		return (
			<ErrorState
				message={loadError('channel')}
				onRetry={() => refetch()}
				isRetrying={isFetching}
			/>
		);
	if (!channel && !isLoading)
		return <ErrorState message={errors.channelUnavailable} />;

	if (!channel || isLoading) {
		return <CircularLoader onFullScreen />;
	}

	const {
		name,
		description,
		avatarUrl,
		bannerUrl,
		subscribersCount,
		videosCount,
		isSubscribed,
	} = channel;

	const isOwner = paramsChannelId === channelId;
	const isGuest = !!channelId && paramsChannelId !== channelId;

	const handleEditClick = () => {
		router.push(PATH_GENERATORS.editChannel(paramsChannelId));
	};

	const handleSwitchClick = () => {
		router.push(PATH_GENERATORS.myChannels());
	};

	return (
		<>
			<header className={styles.channelHeader}>
				<div className={styles.container}>
					<ChannelBanner url={bannerUrl} />
					<div className={styles.channelInfo}>
						<Avatar size='2xl' src={avatarUrl} />
						<div className={styles.info}>
							<h2 className={styles.name}>{name}</h2>
							<div className={styles.stats}>
								<span>{subscribersCount} subscribers</span>
								<span>•</span>
								<span>{videosCount} videos</span>
							</div>
							<ExpandableText maxLines={2}>{description}</ExpandableText>

							<Show when={isGuest}>
								<SubscribeToChannelButton
									isSubscribed={isSubscribed}
									subscribedToChannelId={paramsChannelId}
								/>
							</Show>

							<Show when={isOwner}>
								<div className={styles.channelActions}>
									<Button onClick={handleSwitchClick}>
										<SwitchIcon size={ICON_SIZE} />
										Switch Channel
									</Button>
									<Button
										background='outlined'
										variant='secondary'
										onClick={handleEditClick}
									>
										<EditIcon size={ICON_SIZE} />
										Edit Channel
									</Button>
								</div>
							</Show>
						</div>
					</div>
				</div>
			</header>
			<Divider />
		</>
	);
};
