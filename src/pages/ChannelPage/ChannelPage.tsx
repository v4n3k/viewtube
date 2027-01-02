'use client';

import type { ChannelVideoSort } from '@/entities/video/model';
import { VideoFeed } from '@/features/video/VideoFeed';
import { Tabs } from '@/shared/ui';
import { ChannelHeader } from '@/widgets/channel/ChannelHeader';
import { useRouter, useSearchParams } from 'next/navigation';
import styles from './ChannelPage.module.css';

const tabs = [
	{ value: 'new', label: 'New' },
	{ value: 'popular', label: 'Popular' },
	{ value: 'old', label: 'Old' },
] as const;

export const ChannelPage = ({ channelId }: { channelId: number }) => {
	const router = useRouter();
	const requestedSort = useSearchParams()?.get('sort');
	const sort = tabs.find(tab => tab.value === requestedSort)?.value ?? 'new';

	function changeSort(next: ChannelVideoSort) {
		const url = new URL(window.location.href);
		if (next === 'new') url.searchParams.delete('sort');
		else url.searchParams.set('sort', next);

		router.replace(url.pathname + url.search + url.hash, { scroll: false });
	}

	return (
		<div className={styles.channelPage}>
			<ChannelHeader channelId={channelId} />
			<Tabs
				className={styles.tabs}
				aria-label='Sort videos'
				tabs={tabs}
				value={sort}
				onChange={changeSort}
			>
				<VideoFeed
					key={channelId}
					type='videos'
					channelId={channelId}
					sort={sort}
				/>
			</Tabs>
		</div>
	);
};
