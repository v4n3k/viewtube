'use client';

import type { Video } from '@/entities/video/model';
import { Button } from '@/shared/ui';
import {
	DislikeIcon,
	FillDislikeIcon,
	FillLikeIcon,
	LikeIcon,
} from '@/shared/ui/icons';
import { useVideoReaction } from './useVideoAction';

export function ReactionButtons({
	video,
}: {
	video: Pick<Video, 'id' | 'isLiked' | 'isDisliked'>;
}) {
	const { mutate, isPending } = useVideoReaction(video.id);
	const Like = video.isLiked ? FillLikeIcon : LikeIcon;
	const Dislike = video.isDisliked ? FillDislikeIcon : DislikeIcon;

	return (
		<>
			<Button
				disabled={isPending}
				aria-pressed={video.isLiked}
				aria-label='Like'
				onClick={() => mutate(video.isLiked ? 'unlike' : 'like')}
			>
				<Like size={20} />
			</Button>
			<Button
				disabled={isPending}
				aria-pressed={video.isDisliked}
				aria-label='Dislike'
				onClick={() => mutate(video.isDisliked ? 'undislike' : 'dislike')}
			>
				<Dislike size={20} />
			</Button>
		</>
	);
}
