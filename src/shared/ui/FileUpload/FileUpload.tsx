'use client';

import clsx from 'clsx';
import { type ChangeEvent, useEffect, useRef } from 'react';
import { RequiredMark } from '../FieldLabel';
import styles from './FileUpload.module.css';

interface FileUploadProps {
	className?: string;
	onFileSelect: (file: File | null) => void;
	accept: string;
	disabled?: boolean;
	initialFile?: File | null;

	placeholder?: string;
	required?: boolean;
	supportText?: string;
	showPreviewImage?: boolean;
	errorMessage?: string;
	roundedFull?: boolean;
	aspectRatio?: 'default' | 'square' | 'banner';
}

export const FileUpload = ({
	className,
	onFileSelect,
	accept,
	disabled = false,
	initialFile = null,

	placeholder = 'Upload file',
	required,
	supportText = 'Supported formats',
	showPreviewImage = false,
	errorMessage,
	roundedFull = false,
	aspectRatio = 'default',
}: FileUploadProps) => {
	const selectedFile = initialFile;

	const previewRef = useRef<HTMLImageElement>(null);

	useEffect(() => {
		const img = previewRef.current;
		if (!img || !selectedFile) {
			return;
		}

		const url = URL.createObjectURL(selectedFile);
		img.src = url;

		return () => URL.revokeObjectURL(url);
	}, [selectedFile, showPreviewImage]);

	const formatFileSize = (bytes: number): string => {
		if (bytes === 0) return '0 Bytes';
		const k = 1024;
		const sizes = ['Bytes', 'KB', 'MB', 'GB'];
		const i = Math.floor(Math.log(bytes) / Math.log(k));
		return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
	};

	const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
		const file = e.target.files?.[0] || null;

		if (file) onFileSelect(file);
		e.target.value = '';
	};
	const handleRemove = () => {
		if (!disabled) onFileSelect(null);
	};
	const isImage = selectedFile && selectedFile.type.startsWith('image/');

	return (
		<div className={clsx(styles.container, className)}>
			<input
				aria-label={placeholder}
				aria-required={required}
				type='file'
				accept={accept}
				onChange={handleFileChange}
				disabled={disabled}
				className={styles.fileInput}
			/>
			<div
				className={clsx(styles.uploadArea, {
					[styles.roundedFull]: roundedFull,
					[styles.square]: aspectRatio === 'square',
					[styles.banner]: aspectRatio === 'banner',
					[styles.disabled]: disabled,
					[styles.error]: errorMessage,
				})}
			>
				{isImage && showPreviewImage ? (
					<div
						className={clsx(styles.previewWrapper, {
							[styles.roundedFull]: roundedFull,
						})}
					>
						{/* Object URLs are scoped to this file input and revoked on cleanup. */}
						{/* eslint-disable-next-line @next/next/no-img-element */}
						<img
							ref={previewRef}
							alt='Preview'
							className={styles.previewImage}
						/>
					</div>
				) : selectedFile ? (
					<div className={styles.fileInfo}>
						<p className={styles.fileName}>{selectedFile.name}</p>
						<p className={styles.fileSize}>
							{formatFileSize(selectedFile.size)}
						</p>
					</div>
				) : (
					<div className={styles.placeholder}>
						<p className={styles.placeholderText}>
							{placeholder}
							{required && <RequiredMark />}
						</p>
						<p className={styles.supportText}>{supportText}</p>
					</div>
				)}
			</div>

			{selectedFile && (
				<button
					type='button'
					className={styles.removeButton}
					disabled={disabled}
					aria-label={'Remove ' + selectedFile.name}
					onClick={handleRemove}
				>
					×
				</button>
			)}
			{errorMessage && (
				<div role='alert' className={styles.errorMessage}>
					{errorMessage}
				</div>
			)}
		</div>
	);
};
