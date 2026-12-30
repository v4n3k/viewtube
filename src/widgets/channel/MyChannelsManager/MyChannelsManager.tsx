'use client';

import { loadError } from '@/shared/lib/errors';
import { useSession } from '@/entities/session';
import { PATH_GENERATORS } from '@/shared/config/routes';
import { MyChannelsList } from '@/entities/channel/ui';
import { useDeleteChannel } from '@/features/channel/deleteChannel';
import { useGetMyChannels } from '@/features/channel/getMyChannels';
import { useSelectChannel } from '@/features/channel/selectChannel';
import { ButtonLink, ConfirmModal, ErrorState, Show } from '@/shared/ui';
import { useState } from 'react';
import { GoPlus } from 'react-icons/go';
import styles from './MyChannelsManager.module.css';

const MAX_CHANNELS_COUNT = 3;

export const MyChannelsManager = () => {
	const [isModalOpen, setIsModalOpen] = useState(false);
	const [channelIdToDelete, setChannelIdToDelete] = useState<number | null>(
		null,
	);

	const { channelId } = useSession();

	const { data: myChannels, isError, isFetching, refetch } = useGetMyChannels();
	const { deleteChannel } = useDeleteChannel();
	const { selectChannel, isPending: isSelecting } = useSelectChannel();

	const handleDeleteClick = (channelId: number) => {
		setChannelIdToDelete(channelId);
		setIsModalOpen(true);
	};

	const handleConfirmDelete = () => {
		if (channelIdToDelete !== null) {
			deleteChannel(channelIdToDelete);
			setIsModalOpen(false);
			setChannelIdToDelete(null);
		}
	};

	const handleCancelDelete = () => {
		setIsModalOpen(false);
		setChannelIdToDelete(null);
	};

	if (isError)
		return (
			<ErrorState
				message={loadError('channels')}
				onRetry={() => refetch()}
				isRetrying={isFetching}
			/>
		);
	if (!myChannels) return <p>Loading channels…</p>;

	return (
		<div className={styles.myChannelsManager}>
			<MyChannelsList
				selectedChannelId={channelId}
				channels={myChannels}
				onSelect={selectChannel}
				isSelecting={isSelecting}
				onDelete={handleDeleteClick}
			/>
			<Show when={myChannels.length < MAX_CHANNELS_COUNT}>
				<ButtonLink
					className={styles.createChannel}
					href={PATH_GENERATORS.createChannel()}
				>
					<GoPlus size={28} aria-hidden />
					Create new channel
				</ButtonLink>
			</Show>

			<ConfirmModal
				isOpen={isModalOpen}
				title='Delete channel?'
				description='	This action cannot be undone. All content in this channel will be
					permanently deleted.'
				onClose={handleCancelDelete}
				onConfirm={handleConfirmDelete}
			/>
		</div>
	);
};
