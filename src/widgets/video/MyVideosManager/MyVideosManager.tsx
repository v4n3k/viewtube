'use client';

import type { VisibilityHandler } from '@/entities/video/model';
import { useDeleteVideo } from '@/features/video/deleteVideo';
import { MyVideosList } from '@/features/video/myVideos';
import { useToggleVisibility } from '@/features/video/toggleVisibility';
import { ConfirmModal } from '@/shared/ui';
import { useState } from 'react';

export const MyVideosManager = () => {
	const [isModalOpen, setIsModalOpen] = useState(false);
	const [videoIdToDelete, setVideoIdToDelete] = useState<number | null>(null);

	const { toggleVisibility, isPending } = useToggleVisibility();
	const { deleteVideo } = useDeleteVideo();

	const handleVisibilityClick: VisibilityHandler = (videoId, visibility) => {
		toggleVisibility({ videoId, visibility });
	};

	const handleDeleteClick = (videoId: number) => {
		setIsModalOpen(true);
		setVideoIdToDelete(videoId);
	};

	const handleConfirmDelete = () => {
		if (videoIdToDelete === null) return;

		deleteVideo(videoIdToDelete);
		setIsModalOpen(false);
		setVideoIdToDelete(null);
	};

	const handleCancelDelete = () => {
		setIsModalOpen(false);
		setVideoIdToDelete(null);
	};

	return (
		<>
			<MyVideosList
				isUpdating={isPending}
				onToggleVisibility={handleVisibilityClick}
				onDelete={handleDeleteClick}
			/>
			<ConfirmModal
				isOpen={isModalOpen}
				title='Delete video'
				description='Are you sure you want to delete this video?'
				onClose={handleCancelDelete}
				onConfirm={handleConfirmDelete}
			/>
		</>
	);
};
