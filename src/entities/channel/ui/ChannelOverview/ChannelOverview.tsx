import type { Channel } from '@/entities/channel/model';
import { formatCompactNumber } from '@/shared/lib';
import { ChannelAvatar, ChannelLink, ChannelLinkProvider } from '@/shared/ui';
import type { ReactNode } from 'react';
import styles from './ChannelOverview.module.css';

interface ChannelOverviewProps extends Pick<
	Channel,
	'id' | 'avatarUrl' | 'name' | 'subscribersCount'
> {
	subscriptionButton?: ReactNode;
}

export const ChannelOverview = ({
	id,
	avatarUrl,
	name,
	subscribersCount,
	subscriptionButton,
}: ChannelOverviewProps) => {
	const formattedSubscribersCount = formatCompactNumber(subscribersCount);

	return (
		<div className={styles.channelOverview}>
			<ChannelLinkProvider channelId={id}>
				<ChannelLink aria-label={`Open channel ${name}`}>
					<ChannelAvatar
						channelId={id}
						channelName={name}
						src={avatarUrl}
						size='xl'
					/>
				</ChannelLink>
				<div>
					<ChannelLink className={styles.channelName}>{name}</ChannelLink>
					<span className={styles.subscribersCount}>
						{formattedSubscribersCount} subscribers
					</span>
				</div>
			</ChannelLinkProvider>
			{subscriptionButton}
		</div>
	);
};
