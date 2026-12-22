'use client';

import { Button, Show } from '@/shared/ui';
import { MdCheckCircle, MdOutlineCheckCircle } from 'react-icons/md';
import { useToggleSubscription } from '../../model';
import styles from './SubscribeToChannelButton.module.css';

interface SubscribeToChannelButtonProps {
	isSubscribed: boolean;
	subscribedToChannelId: number;
}

const ICON_SIZE = 20;

export const SubscribeToChannelButton = ({
	isSubscribed,
	subscribedToChannelId,
}: SubscribeToChannelButtonProps) => {
	const { mutate, isPending } = useToggleSubscription(subscribedToChannelId);
	return (
		<Button
			disabled={isPending}
			aria-pressed={isSubscribed}
			className={styles.subscribeButton}
			onClick={() => mutate(!isSubscribed)}
		>
			<Show when={isSubscribed}>
				Subscribed <MdCheckCircle size={ICON_SIZE} />
			</Show>
			<Show when={!isSubscribed}>
				Subscribe <MdOutlineCheckCircle size={ICON_SIZE} />
			</Show>
		</Button>
	);
};
