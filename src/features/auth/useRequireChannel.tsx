'use client';

import { useSession } from '@/entities/session';
import { PATH_GENERATORS } from '@/shared/config/routes';
import { ConfirmModal } from '@/shared/ui';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

export function useRequireChannel() {
	const { isAuth, channelId } = useSession();
	const router = useRouter();
	const [isOpen, setIsOpen] = useState(false);
	const action = isAuth ? 'Create channel' : 'Sign in';

	return {
		onRequestChannel: channelId === null ? () => setIsOpen(true) : undefined,
		channelRequiredModal: channelId === null && (
			<ConfirmModal
				isOpen={isOpen}
				title={isAuth ? 'Create a channel to continue' : 'Sign in to continue'}
				description={
					isAuth
						? 'You need a channel to rate videos, save them or subscribe.'
						: 'Sign in to rate videos, save them or subscribe to channels.'
				}
				confirmButtonText={action}
				confirmButtonVariant='primary'
				onClose={() => setIsOpen(false)}
				onConfirm={() => {
					setIsOpen(false);
					router.push(
						isAuth ? PATH_GENERATORS.createChannel() : PATH_GENERATORS.signIn(),
					);
				}}
			/>
		),
	};
}
