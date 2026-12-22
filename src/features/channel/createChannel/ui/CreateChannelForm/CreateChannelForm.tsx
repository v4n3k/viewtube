'use client';

import { useMediaForm } from '@/shared/lib/forms/useMediaForm';
import { Button, ImageUploadInput, TextArea, TextField } from '@/shared/ui';

import { createChannelFormSchema, useCreateChannel } from '../../model';
import styles from './CreateChannelForm.module.css';

type FormState = {
	name: string;
	description: string;
	avatarFile: File | null;
	bannerFile: File | null;
};

const initialFormState: FormState = {
	name: '',
	description: '',
	avatarFile: null,
	bannerFile: null,
};

export const CreateChannelForm = () => {
	const { createChannel, isPending } = useCreateChannel();

	const { form, errors, update, handleSubmit, resetForm } = useMediaForm(
		initialFormState,
		createChannelFormSchema,
		createChannel,
		isPending,
	);
	const { name, description, avatarFile, bannerFile } = form;

	return (
		<section className={styles.formContainer}>
			<h2 className={styles.title}>Create channel</h2>
			<form className={styles.form} onSubmit={handleSubmit}>
				<div className={styles.bannerContainer}>
					<ImageUploadInput
						disabled={isPending}
						className={styles.bannerUploadInput}
						initialImage={bannerFile}
						placeholder='Upload banner'
						onImageSelect={value => update('bannerFile', value)}
						errorMessage={errors.bannerFile}
						aspectRatio='banner'
					/>
				</div>
				<div className={styles.inputsContainer}>
					<ImageUploadInput
						disabled={isPending}
						className={styles.avatarUploadInput}
						initialImage={avatarFile}
						placeholder='Upload avatar'
						onImageSelect={value => update('avatarFile', value)}
						errorMessage={errors.avatarFile}
						roundedFull
					/>
					<div className={styles.textInputsContainer}>
						<TextField
							disabled={isPending}
							type='text'
							value={name}
							onChange={event => update('name', event.target.value)}
							placeholder='Title'
							errorMessage={errors.name}
						/>
						<TextArea
							disabled={isPending}
							value={description}
							onChange={event => update('description', event.target.value)}
							placeholder='Description'
							errorMessage={errors.description}
						/>
					</div>
				</div>

				<div className={styles.buttonsContainer}>
					<Button
						type='button'
						disabled={isPending}
						background='transparent'
						onClick={resetForm}
					>
						Reset
					</Button>
					<Button type='submit' isLoading={isPending}>
						Create
					</Button>
				</div>
			</form>
		</section>
	);
};
