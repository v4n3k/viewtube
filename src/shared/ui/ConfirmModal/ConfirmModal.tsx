'use client';

import { Button, ButtonLink, Modal } from '@/shared/ui';
import styles from './ConfirmModal.module.css';

type ConfirmModalProps = {
	isOpen: boolean;
	onClose: () => void;
	title: string;
	description: string;
	confirmButtonText?: string;
	cancelButtonText?: string;
	confirmButtonVariant?: 'primary' | 'secondary' | 'danger';
} & (
	| { onConfirm: () => void; confirmHref?: never }
	| { confirmHref: string; onConfirm?: never }
);

export const ConfirmModal = ({
	isOpen,
	onClose,
	onConfirm,
	confirmHref,
	title,
	description,
	confirmButtonText = 'Delete',
	cancelButtonText = 'Cancel',
	confirmButtonVariant = 'danger',
}: ConfirmModalProps) => {
	return (
		<Modal
			isOpen={isOpen}
			title={title}
			footer={
				<>
					<Button onClick={onClose}>{cancelButtonText}</Button>
					{confirmHref !== undefined ? (
						<ButtonLink
							href={confirmHref}
							variant={confirmButtonVariant}
							onNavigate={onClose}
						>
							{confirmButtonText}
						</ButtonLink>
					) : (
						<Button variant={confirmButtonVariant} onClick={onConfirm}>
							{confirmButtonText}
						</Button>
					)}
				</>
			}
			onClose={onClose}
		>
			<p className={styles.modalDescription}>{description}</p>
		</Modal>
	);
};
