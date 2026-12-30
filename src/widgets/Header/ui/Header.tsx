'use client';

import { returnFromVideo } from '@/entities/video/lib/transitions';
import { useSession } from '@/entities/session';
import { useSignOut } from '@/features/auth/signOut/useSignOut';
import { useGetChannel } from '@/features/channel/getChannel';
import { PATH_GENERATORS } from '@/shared/config/routes';
import { Avatar, Button, ButtonLink, Link, Show } from '@/shared/ui';
import { usePathname } from 'next/navigation';
import { GoPlus } from 'react-icons/go';
import {
	TbLayoutSidebarLeftCollapse,
	TbLayoutSidebarLeftExpand,
} from 'react-icons/tb';
import styles from './Header.module.css';
import { SearchBox } from './SearchBox';

interface HeaderProps {
	isSidebarExpanded: boolean;
	onToggleSidebar: () => void;
}

export const Header = ({ isSidebarExpanded, onToggleSidebar }: HeaderProps) => {
	const signOut = useSignOut();
	const pathname = usePathname();
	const viewer = useSession();
	const { channelId, isAuth, isPending, isError } = viewer;

	const { data: channel } = useGetChannel(channelId, viewer);

	return (
		<header className={styles.header}>
			<div className={styles.left}>
				<Button
					aria-label='Toggle sidebar'
					aria-expanded={isSidebarExpanded}
					className={styles.toggleSidebarButton}
					background='transparent'
					onClick={onToggleSidebar}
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
						<ButtonLink
							className={styles.actionLink}
							href={PATH_GENERATORS.upload()}
						>
							<GoPlus size={28} />
							Upload video
						</ButtonLink>
						<Link
							className={styles.avatarLink}
							aria-label='Your channel'
							href={PATH_GENERATORS.channel(channelId)}
							variant='text'
						>
							<Avatar
								className={styles.avatar}
								src={channel?.avatarUrl ?? null}
								channelId={channelId}
								channelName={channel?.name}
								size='lg'
							/>
						</Link>
					</>
				)}
				<Show when={!channelId && isAuth}>
					<ButtonLink
						className={styles.actionLink}
						href={PATH_GENERATORS.createChannel()}
					>
						<GoPlus size={28} />
						Create channel
					</ButtonLink>
				</Show>
				<Show when={!isPending && !isError && !isAuth}>
					<ButtonLink
						className={styles.actionLink}
						href={PATH_GENERATORS.signIn()}
					>
						Sign in
					</ButtonLink>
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
