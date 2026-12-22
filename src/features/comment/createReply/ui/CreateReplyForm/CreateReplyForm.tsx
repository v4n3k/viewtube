'use client';

import { Button, TextField } from '@/shared/ui';
import { ChangeEvent, FormEvent, useEffect, useRef } from 'react';
import { useCreateComment } from '../../../createComment';
import styles from './CreateReplyForm.module.css';

interface ReplyFormProps {
	onCancel: () => void;
	onSuccess: () => void;
	videoId: number;
	commentId: number;
}

export const CreateReplyForm = ({
	onCancel,
	onSuccess,
	videoId,
	commentId,
}: ReplyFormProps) => {
	const inputRef = useRef<HTMLInputElement>(null);

	const { createComment, isPending, text, setText } = useCreateComment(
		videoId,
		commentId,
	);

	const handleTextChange = (e: ChangeEvent<HTMLInputElement>) => {
		setText(e.target.value);
	};

	const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
		e.preventDefault();
		createComment(onSuccess);
	};

	useEffect(() => {
		if (inputRef.current) {
			inputRef.current.focus();
		}
	}, []);

	return (
		<form className={styles.form} onSubmit={handleSubmit}>
			<TextField
				ref={inputRef}
				value={text}
				onChange={handleTextChange}
				placeholder='Add reply...'
			/>
			<div className={styles.actions}>
				<Button type='button' background='transparent' onClick={onCancel}>
					Cancel
				</Button>
				<Button type='submit' disabled={isPending || !text.trim()}>
					Reply
				</Button>
			</div>
		</form>
	);
};
