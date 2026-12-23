'use client';

import { Button, TextField } from '@/shared/ui';
import clsx from 'clsx';
import { type FormEvent, useRef, useState } from 'react';
import { useCreateComment } from '../../model';
import styles from './CreateCommentForm.module.css';

type CreateCommentFormProps = { videoId: number } & (
	| { parentCommentId?: null; onCancel?: never; onSuccess?: never }
	| { parentCommentId: number; onCancel: () => void; onSuccess: () => void }
);

export function CreateCommentForm({
	videoId,
	parentCommentId = null,
	onCancel,
	onSuccess,
}: CreateCommentFormProps) {
	const isReply = parentCommentId !== null;

	const [text, setText] = useState('');
	const [showActions, setShowActions] = useState(isReply);
	const inputRef = useRef<HTMLInputElement>(null);
	const { mutate: createComment, isPending } = useCreateComment();

	const canSubmit = !isPending && !!text.trim();

	function resetForm() {
		setText('');
		setShowActions(isReply);
		inputRef.current?.blur();
	}

	function handleSubmit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();

		if (!canSubmit) return;

		createComment(
			{ videoId, parentCommentId, text: text.trim() },
			{
				onSuccess: () => {
					resetForm();
					onSuccess?.();
				},
			},
		);
	}

	return (
		<form
			className={clsx(styles.form, isReply && styles.reply)}
			onSubmit={handleSubmit}
		>
			<TextField
				ref={inputRef}
				aria-label={isReply ? 'Add reply' : 'Add comment'}
				placeholder={isReply ? 'Add reply...' : 'Add comment...'}
				autoFocus={isReply}
				maxLength={5000}
				disabled={isPending}
				value={text}
				onChange={event => setText(event.target.value)}
				onFocus={() => setShowActions(true)}
			/>
			{showActions && (
				<div className={styles.actions}>
					<Button
						type='button'
						background='transparent'
						disabled={isPending}
						onClick={() => {
							resetForm();
							onCancel?.();
						}}
					>
						Cancel
					</Button>
					<Button type='submit' disabled={!canSubmit} isLoading={isPending}>
						{isReply ? 'Reply' : 'Comment'}
					</Button>
				</div>
			)}
		</form>
	);
}
