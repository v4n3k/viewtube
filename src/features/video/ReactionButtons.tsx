'use client';

import type { Video } from '@/entities/video/model';
import { formatCompactNumber } from '@/shared/lib';
import { Button } from '@/shared/ui';
import {
	DislikeIcon,
	FillDislikeIcon,
	FillLikeIcon,
	LikeIcon,
} from '@/shared/ui/icons';
import { useVideoReaction } from './useVideoAction';

export function ReactionButtons({
	onRequestChannel,
	video,
}: {
	onRequestChannel?: () => void;
	video: Pick<Video, 'id' | 'likesCount' | 'isLiked' | 'isDisliked'>;
}) {
	const { mutate, isPending } = useVideoReaction(video.id);
	const { likesCount, isLiked, isDisliked } = video;

	const formattedLikesCount = formatCompactNumber(likesCount);

	const likesLabel = `${likesCount.toLocaleString('en-US')} ${likesCount === 1 ? 'like' : 'likes'}`;

	const Like = isLiked ? FillLikeIcon : LikeIcon;
	const Dislike = isDisliked ? FillDislikeIcon : DislikeIcon;

	return (
		<>
			<Button
				disabled={isPending}
				aria-pressed={isLiked}
				aria-label={`Like, ${likesLabel}`}
				title={likesLabel}
				onClick={
					onRequestChannel ?? (() => mutate(isLiked ? 'unlike' : 'like'))
				}
			>
				<Like size={20} />
				{formattedLikesCount}
			</Button>
			<Button
				disabled={isPending}
				aria-pressed={isDisliked}
				aria-label='Dislike'
				onClick={
					onRequestChannel ??
					(() => mutate(isDisliked ? 'undislike' : 'dislike'))
				}
			>
				<Dislike size={20} />
			</Button>
		</>
	);
}
