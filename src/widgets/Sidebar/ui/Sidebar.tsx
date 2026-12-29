'use client';

import { useSession } from '@/entities/session';
import { ThemeToggle } from '@/features/theme/toggleTheme';
import { PATH_GENERATORS } from '@/shared/config/routes';
import { Show } from '@/shared/ui';
import {
	ArrowRightIcon,
	HistoryIcon,
	HomeIcon,
	LikedVideosIcon,
	MyChannelsIcon,
	MyVideosIcon,
	SubscriptionsIcon,
	WatchLaterIcon,
} from '@/shared/ui/icons';
import { SidebarLink } from '../ui/SidebarLink/SidebarLink';
import { SidebarSection } from '../ui/SidebarSection/SidebarSection';
import styles from './Sidebar.module.css';

export const Sidebar = ({ isExpanded }: { isExpanded: boolean }) => {
	const { channelId, session } = useSession();

	return (
		<aside className={styles.sidebar} data-expanded={isExpanded}>
			<SidebarSection>
				<SidebarLink href={PATH_GENERATORS.home()} Icon={HomeIcon}>
					Home
				</SidebarLink>
				<SidebarLink
					href={PATH_GENERATORS.subscriptions()}
					Icon={SubscriptionsIcon}
				>
					Subscriptions
				</SidebarLink>
			</SidebarSection>

			<SidebarSection withoutDivider={!isExpanded}>
				<SidebarLink
					href={
						channelId
							? PATH_GENERATORS.channel(channelId)
							: session
								? PATH_GENERATORS.createChannel()
								: PATH_GENERATORS.signIn()
					}
					Icon={ArrowRightIcon}
					iconPosition='right'
				>
					You
				</SidebarLink>
				<SidebarLink href={PATH_GENERATORS.myVideos()} Icon={MyVideosIcon}>
					My videos
				</SidebarLink>
				<SidebarLink href={PATH_GENERATORS.myChannels()} Icon={MyChannelsIcon}>
					My channels
				</SidebarLink>
				<SidebarLink href={PATH_GENERATORS.history()} Icon={HistoryIcon}>
					History
				</SidebarLink>

				<SidebarLink href={PATH_GENERATORS.watchLater()} Icon={WatchLaterIcon}>
					Watch later
				</SidebarLink>
				<SidebarLink
					href={PATH_GENERATORS.likedVideos()}
					Icon={LikedVideosIcon}
				>
					Liked videos
				</SidebarLink>
			</SidebarSection>

			<Show when={isExpanded}>
				<SidebarSection title='Theme' withoutDivider>
					<ThemeToggle />
				</SidebarSection>
			</Show>
		</aside>
	);
};
