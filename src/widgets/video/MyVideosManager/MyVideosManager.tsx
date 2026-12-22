'use client';

import type { VisibilityHandler } from '@/entities/video/model';
import { PATH_GENERATORS } from '@/shared/config/routes';
import { useDeleteVideo } from '@/features/video/deleteVideo';
import { MyVideosList } from '@/features/video/myVideos';
import { useToggleVisibility } from '@/features/video/toggleVisibility';
import { ConfirmModal } from '@/shared/ui';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

export const MyVideosManager = () => {
	const router = useRouter();
	const [isModalOpen, setIsModalOpen] = useState(false);
	const [videoIdToDelete, setVideoIdToDelete] = useState<number | null>(null);

	const { toggleVisibility, isPending } = useToggleVisibility();
	const { deleteVideo } = useDeleteVideo();

	const handleEditClick = (videoId: number) => {
		router.push(PATH_GENERATORS.editVideo(videoId));
	};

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
				onEdit={handleEditClick}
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
