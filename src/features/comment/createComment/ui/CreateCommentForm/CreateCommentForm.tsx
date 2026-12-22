'use client';

import { Button, CircularLoader, Show, TextField } from '@/shared/ui';
import { ChangeEvent, FormEvent, useCallback, useRef, useState } from 'react';
import { useCreateComment } from '../../model';
import styles from './CreateCommentForm.module.css';

export const CreateCommentForm = ({ videoId }: { videoId: number }) => {
	const [areButtonsVisible, setAreButtonsVisible] = useState(false);
	const inputRef = useRef<HTMLInputElement>(null);

	const {
		createComment,
		isPending,

		text,
		setText,
	} = useCreateComment(videoId);

	const handleTextChange = (e: ChangeEvent<HTMLInputElement>) => {
		setText(e.target.value);
	};

	const handleInputFocus = () => {
		setAreButtonsVisible(true);
	};

	const handleHideButtons = useCallback(() => {
		setAreButtonsVisible(false);
	}, [setAreButtonsVisible]);

	const handleFormSubmit = (e: FormEvent<HTMLFormElement>) => {
		e.preventDefault();
		createComment(handleHideButtons);
	};

	const handleCancel = () => {
		setText('');
		handleHideButtons();
		inputRef.current?.blur();
	};

	return (
		<Show when={!isPending} fallback={<CircularLoader paddingY='40px' />}>
			<form className={styles.form} onSubmit={handleFormSubmit}>
				<TextField
					ref={inputRef}
					placeholder='Add comment...'
					value={text}
					onChange={handleTextChange}
					onFocus={handleInputFocus}
				/>
				<Show when={areButtonsVisible}>
					<div className={styles.actions}>
						<Button
							type='button'
							background='transparent'
							onClick={handleCancel}
						>
							Cancel
						</Button>
						<Button type='submit' disabled={!text.trim()}>
							Comment
						</Button>
					</div>
				</Show>
			</form>
		</Show>
	);
};
