'use client';

import { searchChannels } from '@/entities/channel/api';
import { ChannelOverview } from '@/entities/channel/ui';
import { videoSearchOptions } from '@/entities/video/api/queries';
import { VideoFeedList } from '@/features/video/VideoFeed';
import { keys, nextPage } from '@/shared/api';
import { Button, DataList } from '@/shared/ui';
import { useInfiniteQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { PATH_GENERATORS } from '@/shared/config/routes';
import styles from './SearchResultsPage.module.css';

const channelLimit = 3;

export function SearchResultsPage({ query }: { query: string }) {
	if (!query)
		return <h1 className={styles.title}>Search for videos and channels</h1>;
	return <Results query={query} />;
}

function Results({ query }: { query: string }) {
	const literal = useSearchParams()?.get('literal') === '1' ? 1 : undefined;
	const videos = useInfiniteQuery({
		...videoSearchOptions(query, literal),
		select: data => data.pages.flatMap(page => page.items),
	});
	const channels = useInfiniteQuery({
		queryKey: [
			...keys.channelSearch(query, channelLimit),
			...(literal ? ['literal'] : []),
		],
		queryFn: ({ pageParam: page, signal }) =>
			searchChannels({ q: query, literal, page, limit: channelLimit }, signal),
		initialPageParam: 1,
		getNextPageParam: nextPage,
		select: data => data.pages.flatMap(page => page.items),
	});

	const labels = [videos.data?.[0]?.title, channels.data?.[0]?.name].filter(
		(s): s is string => !!s,
	);
	const correction =
		!literal &&
		/^[\p{L}]{5,}$/u.test(query) &&
		!labels.some(label => label.toLowerCase().includes(query.toLowerCase()))
			? labels
					.flatMap(label => label.match(/[\p{L}]+/gu) ?? [])
					.find(word => oneEdit(query.toLowerCase(), word.toLowerCase()))
			: undefined;
	const url = PATH_GENERATORS.searchResults(query);
	const noChannels = channels.isSuccess && channels.data.length === 0;
	const noVideos = videos.isSuccess && videos.data.length === 0;

	return (
		<div className={styles.results}>
			<h1 className={styles.title}>Results for “{query}”</h1>
			{correction && (
				<p className={styles.empty}>
					Including results for <strong>{correction}</strong>.{' '}
					<Link href={url + '&literal=1'}>Search only for “{query}”</Link>
				</p>
			)}
			{literal && (
				<Link className={styles.empty} href={url}>
					Include similar matches
				</Link>
			)}
			{noChannels && noVideos && (
				<p className={styles.empty} role='status'>
					No videos or channels found. Try a different search.
				</p>
			)}
			{!noChannels && (
				<div className={styles.channels}>
					<DataList
						title='Channels'
						dataName='channels'
						items={channels.data}
						isLoading={channels.isLoading}
						isError={channels.isError}
						error={channels.error}
						isRetrying={channels.isFetching}
						onRetry={() =>
							channels.isFetchNextPageError
								? channels.fetchNextPage()
								: channels.refetch()
						}
						renderItem={channel => (
							<li className={styles.channel}>
								<ChannelOverview {...channel} />
							</li>
						)}
					/>
					{channels.hasNextPage && !channels.isError && (
						<Button
							background='outlined'
							isLoading={channels.isFetchingNextPage}
							onClick={() => channels.fetchNextPage()}
						>
							Show more channels
						</Button>
					)}
				</div>
			)}
			{!noVideos && <VideoFeedList feed={videos} title='Videos' />}
		</div>
	);
}

// Offer a correction only for a single insertion, deletion, replacement or swap.
function oneEdit(a: string, b: string): boolean {
	if (a.length > b.length) return oneEdit(b, a);
	if (b.length - a.length > 1) return false;
	let i = 0;
	while (i < a.length && a[i] === b[i]) i++;
	if (a.length !== b.length) return a.slice(i) === b.slice(i + 1);
	return (
		a.slice(i + 1) === b.slice(i + 1) ||
		(a[i] === b[i + 1] &&
			a[i + 1] === b[i] &&
			a.slice(i + 2) === b.slice(i + 2))
	);
}
