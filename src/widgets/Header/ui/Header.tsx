'use client';

import { returnFromVideo } from '@/entities/video/lib/transitions';
import { useSession } from '@/entities/session';
import { useSignOut } from '@/features/auth/signOut/useSignOut';
import { useGetChannel } from '@/features/channel/getChannel';
import { PATH_GENERATORS } from '@/shared/config/routes';
import { useSidebarStore, withViewTransition } from '@/shared/lib';
import { Avatar, Button, Link, Show } from '@/shared/ui';
import { usePathname, useRouter } from 'next/navigation';
import { GoPlus } from 'react-icons/go';
import {
	TbLayoutSidebarLeftCollapse,
	TbLayoutSidebarLeftExpand,
} from 'react-icons/tb';
import styles from './Header.module.css';
import { SearchBox } from './SearchBox';

export const Header = () => {
	const signOut = useSignOut();
	const router = useRouter();
	const pathname = usePathname();
	const viewer = useSession();
	const { channelId, isAuth, isPending, isError } = viewer;

	const isSidebarExpanded = useSidebarStore(state => state.isSidebarExpanded);
	const toggleSidebar = useSidebarStore(state => state.toggleSidebar);

	const handleToggleSidebar = () => withViewTransition(toggleSidebar);

	const { data: channel } = useGetChannel(channelId, viewer);

	const handleUploadVideoClick = () => {
		router.push(PATH_GENERATORS.upload());
	};

	const handleCreateChannelClick = () => {
		router.push(PATH_GENERATORS.createChannel());
	};

	const handleSignInClick = () => {
		router.push(PATH_GENERATORS.signIn());
	};

	return (
		<header className={styles.header}>
			<div className={styles.left}>
				<Button
					aria-label='Toggle sidebar'
					aria-expanded={isSidebarExpanded}
					className={styles.toggleSidebarButton}
					background='transparent'
					onClick={handleToggleSidebar}
				>
					{isSidebarExpanded ? (
						<TbLayoutSidebarLeftCollapse size={24} />
					) : (
						<TbLayoutSidebarLeftExpand size={24} />
					)}
				</Button>
				<Link
					className={styles.logo}
					href={PATH_GENERATORS.home()}
					transitionTypes={returnFromVideo(pathname)}
					variant='text'
				>
					ViewTube
				</Link>
			</div>

			<SearchBox />

			<div className={styles.right}>
				{channelId && (
					<>
						<Button onClick={handleUploadVideoClick}>
							<GoPlus size={28} />
							Upload video
						</Button>
						<Link
							className={styles.avatarLink}
							aria-label='Your channel'
							href={PATH_GENERATORS.channel(channelId)}
							variant='text'
						>
							<Avatar
								className={styles.avatar}
								src={channel?.avatarUrl || ''}
								size='lg'
							/>
						</Link>
					</>
				)}
				<Show when={!channelId && isAuth}>
					<Button onClick={handleCreateChannelClick}>
						<GoPlus size={28} />
						Create channel
					</Button>
				</Show>
				<Show when={!isPending && !isError && !isAuth}>
					<Button onClick={handleSignInClick}>Sign in</Button>
				</Show>
				<Show when={isAuth}>
					<Button
						className={styles.signOut}
						onClick={() => signOut.mutate()}
						isLoading={signOut.isPending}
						variant='danger'
					>
						Sign out
					</Button>
				</Show>
			</div>
		</header>
	);
};
