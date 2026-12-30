import { FileUpload } from '@/shared/ui';

interface VideoUploadInputProps {
	onFileSelect: (file: File | null) => void;
	disabled?: boolean;
	initialFile?: File | null;
	placeholder?: string;
	required?: boolean;
	errorMessage?: string;
}

export const VideoUploadInput = ({
	onFileSelect,
	disabled,
	initialFile,
	placeholder,
	required,
	errorMessage,
}: VideoUploadInputProps) => (
	<FileUpload
		onFileSelect={onFileSelect}
		accept='video/*'
		disabled={disabled}
		initialFile={initialFile}
		placeholder={placeholder}
		required={required}
		supportText='Supports MP4, AVI, WMV and other video formats'
		showPreviewImage={false}
		errorMessage={errorMessage}
	/>
);
