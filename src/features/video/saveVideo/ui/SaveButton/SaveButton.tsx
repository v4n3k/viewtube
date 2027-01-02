'use client';

import { Button, Show } from '@/shared/ui';
import { BookmarkIcon, FillBookmarkIcon } from '@/shared/ui/icons';
import { useToggleSaveVideo } from '../../../useVideoAction';
import styles from './SaveButton.module.css';

const ICON_SIZE = 20;
export function SaveButton({
	videoId,
	onRequestChannel,
	isSaved,
}: {
	videoId: number;
	onRequestChannel?: () => void;
	isSaved: boolean;
}) {
	const { mutate, isPending } = useToggleSaveVideo(videoId);

	return (
		<Button
			disabled={isPending}
			aria-pressed={isSaved}
			className={styles.saveButton}
			onClick={onRequestChannel ?? (() => mutate(!isSaved))}
		>
			<Show when={isSaved}>
				<FillBookmarkIcon size={ICON_SIZE} /> Saved
			</Show>
			<Show when={!isSaved}>
				<BookmarkIcon size={ICON_SIZE} /> Save
			</Show>
		</Button>
	);
}
