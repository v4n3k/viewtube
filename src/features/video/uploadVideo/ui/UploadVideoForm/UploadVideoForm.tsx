'use client';

import { useMediaForm } from '@/shared/lib/forms/useMediaForm';
import {
	Button,
	ImageUploadInput,
	TextArea,
	TextField,
	VideoUploadInput,
} from '@/shared/ui';

import { uploadVideoFormSchema, useUploadVideo } from '../../model';
import styles from './UploadVideoForm.module.css';

type FormState = {
	title: string;
	description: string;
	videoFile: File | null;
	previewFile: File | null;
};

const initialFormState: FormState = {
	title: '',
	description: '',
	videoFile: null,
	previewFile: null,
};

export const UploadVideoForm = () => {
	const { uploadVideo, isPending, progress, cancel } = useUploadVideo();

	const { form, errors, update, handleSubmit, resetForm } = useMediaForm(
		initialFormState,
		uploadVideoFormSchema,
		uploadVideo,
		isPending,
	);
	const { title, description, videoFile, previewFile } = form;

	return (
		<section className={styles.formContainer}>
			<h2 className={styles.title}>Upload Video</h2>
			<form className={styles.form} onSubmit={handleSubmit}>
				<div className={styles.uploadsContainer}>
					<VideoUploadInput
						disabled={isPending}
						initialFile={videoFile}
						onFileSelect={value => update('videoFile', value)}
						placeholder='Upload video'
						errorMessage={errors.videoFile}
					/>
					<ImageUploadInput
						disabled={isPending}
						initialImage={previewFile}
						onImageSelect={value => update('previewFile', value)}
						placeholder='Upload preview image'
						errorMessage={errors.previewFile}
					/>
				</div>

				<TextField
					disabled={isPending}
					type='text'
					value={title}
					onChange={event => update('title', event.target.value)}
					placeholder='Title'
					errorMessage={errors.title}
				/>
				<TextArea
					disabled={isPending}
					value={description}
					onChange={event => update('description', event.target.value)}
					placeholder='Description'
					errorMessage={errors.description}
				/>

				{isPending && (
					<div role='status'>
						<progress value={progress} max={100} />{' '}
						{progress === 100 ? 'Processing video…' : progress + '%'}{' '}
						{progress < 100 && (
							<Button type='button' onClick={cancel}>
								Cancel upload
							</Button>
						)}
					</div>
				)}
				<div className={styles.buttonsContainer}>
					<Button
						type='button'
						background='transparent'
						disabled={isPending}
						onClick={resetForm}
					>
						Reset
					</Button>
					<Button type='submit' isLoading={isPending}>
						Upload
					</Button>
				</div>
			</form>
		</section>
	);
};
