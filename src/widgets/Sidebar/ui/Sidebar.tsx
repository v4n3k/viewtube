'use client';

import { useSession } from '@/entities/session';
import { PATH_GENERATORS } from '@/shared/config/routes';
import { ThemeToggle } from '@/features/theme/toggleTheme';
import { useSidebarStore } from '@/shared/lib';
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
import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import clsx from 'clsx';
import { SidebarLink } from '../ui/SidebarLink/SidebarLink';
import { SidebarSection } from '../ui/SidebarSection/SidebarSection';
import styles from './Sidebar.module.css';

export const Sidebar = () => {
	const pathname = usePathname();
	const setExpanded = useSidebarStore(state => state.setExpanded);
	useEffect(() => {
		const mobile = window.matchMedia('(max-width:760px)');
		function sync() {
			setExpanded(!mobile.matches);
		}
		if (mobile.matches) setExpanded(false);
		mobile.addEventListener('change', sync);
		return () => mobile.removeEventListener('change', sync);
	}, [pathname, setExpanded]);
	const { channelId, session } = useSession();

	const isSidebarExpanded = useSidebarStore(state => state.isSidebarExpanded);

	return (
		<aside
			className={clsx(styles.sidebar, {
				[styles.expanded]: isSidebarExpanded,
			})}
		>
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

			<SidebarSection withoutDivider={!isSidebarExpanded}>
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

			<Show when={isSidebarExpanded}>
				<SidebarSection title='Theme' withoutDivider>
					<ThemeToggle />
				</SidebarSection>
			</Show>
		</aside>
	);
};
