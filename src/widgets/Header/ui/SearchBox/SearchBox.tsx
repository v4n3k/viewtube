'use client';

import { PATH_GENERATORS as paths } from '@/shared/config/routes';
import { Avatar, Button, TextField } from '@/shared/ui';
import { MediaImage } from '@/shared/ui/MediaImage';
import { useRouter, useSearchParams } from 'next/navigation';
import { useId, useRef, useState, type ReactNode } from 'react';
import { CiSearch } from 'react-icons/ci';
import { TbClock, TbX, TbPlayerPlay } from 'react-icons/tb';
import { useSuggestions, useHistory } from './useSearch';
import styles from './SearchBox.module.css';

export const SearchBox = () => {
	const query = useSearchParams()?.get('search_query')?.trim() ?? '';
	return <SearchForm key={query} query={query} />;
};

type Row = {
	label: string;
	icon: ReactNode;
	href?: string;
	historyId?: number;
	group?: string;
};

function highlight(label: string, term: string) {
	const start = label.toLowerCase().indexOf(term.toLowerCase());
	if (!term || start < 0) return label;
	return (
		<>
			{label.slice(0, start)}
			<strong>{label.slice(start, start + term.length)}</strong>
			{label.slice(start + term.length)}
		</>
	);
}

function SearchForm({ query }: { query: string }) {
	const router = useRouter();
	const [value, setValue] = useState(query);
	const [open, setOpen] = useState(false);
	const [active, setActive] = useState(-1);
	const input = useRef<HTMLInputElement>(null);
	const listId = useId();
	const term = value.trim();
	const { entries, change } = useHistory(open);
	const hints = useSuggestions(term, open);
	const rows: Row[] = entries
		.filter(item => item.term.toLowerCase().includes(term.toLowerCase()))
		.slice(0, term ? 2 : 8)
		.map(item => ({ label: item.term, historyId: item.id, icon: <TbClock /> }));
	for (const label of hints?.terms ?? []) {
		if (!rows.some(row => row.label === label))
			rows.push({ label, icon: <CiSearch /> });
	}
	for (const channel of hints?.channels ?? [])
		rows.push({
			label: channel.name,
			href: paths.channel(channel.id),
			group: 'Channels',
			icon: (
				<Avatar
					size='sm'
					channelId={channel.id}
					channelName={channel.name}
					src={channel.avatarUrl}
					alt=''
				/>
			),
		});
	for (const video of hints?.videos ?? [])
		rows.push({
			label: video.title,
			href: paths.video(video.id),
			group: 'Videos',
			icon: video.previewUrl ? (
				<MediaImage src={video.previewUrl} width={64} height={36} alt='' />
			) : (
				<TbPlayerPlay />
			),
		});
	const visible = open && rows.length > 0;
	function close() {
		setOpen(false);
		setActive(-1);
	}
	function choose(row?: Row) {
		const text = row?.label ?? term;
		if (!text) return;
		close();
		input.current?.blur();
		if (!row?.href) {
			setValue(text);
			change({ term: text });
		}
		router.push(row?.href ?? paths.searchResults(text));
	}
	function remove(id?: number) {
		change({ remove: id });
		setActive(-1);
		input.current?.focus();
	}
	return (
		<form
			role='search'
			className={styles.searchBox}
			onBlur={event => {
				if (!event.currentTarget.contains(event.relatedTarget)) close();
			}}
			onKeyDown={event => {
				if (event.key === 'Escape') {
					event.preventDefault();
					close();
					input.current?.focus();
				}
			}}
			onSubmit={event => {
				event.preventDefault();
				choose(visible ? rows[active] : undefined);
			}}
		>
			<TextField
				ref={input}
				className={styles.input}
				type='search'
				name='search_query'
				maxLength={255}
				autoComplete='off'
				aria-label='Search videos and channels'
				placeholder='Search'
				value={value}
				aria-controls={visible ? listId : undefined}
				aria-autocomplete='list'
				aria-activedescendant={
					visible && rows[active] ? listId + active : undefined
				}
				onFocus={() => setOpen(true)}
				onClick={() => setOpen(true)}
				onChange={event => {
					setValue(event.target.value);
					setOpen(true);
					setActive(-1);
				}}
				onKeyDown={event => {
					if (
						event.nativeEvent.isComposing ||
						!['ArrowUp', 'ArrowDown'].includes(event.key)
					)
						return;
					event.preventDefault();
					setOpen(true);
					if (!rows.length) return;
					const next =
						event.key === 'ArrowDown'
							? (active + 1) % rows.length
							: active <= 0
								? rows.length - 1
								: active - 1;
					setActive(next);
					document
						.getElementById(listId + next)
						?.scrollIntoView({ block: 'nearest' });
				}}
			/>
			<Button type='submit' aria-label='Search' className={styles.button}>
				<CiSearch size={27} />
			</Button>
			{visible && (
				<div
					className={styles.panel}
					onMouseDown={event => event.preventDefault()}
				>
					{!term && (
						<div className={styles.section}>
							Recent searches
							<button type='button' onClick={() => remove()}>
								Clear all
							</button>
						</div>
					)}
					<div id={listId} role='listbox' aria-label='Search suggestions'>
						{rows.map((row, index) => (
							<div key={row.href ?? row.label}>
								{row.group && row.group !== rows[index - 1]?.group && (
									<div className={styles.section}>{row.group}</div>
								)}
								<div className={styles.row} data-active={index === active}>
									<button
										type='button'
										tabIndex={-1}
										role='option'
										aria-selected={index === active}
										id={listId + index}
										onClick={() => choose(row)}
									>
										{row.icon}
										<span>{highlight(row.label, term)}</span>
									</button>
									{row.historyId && (
										<button
											type='button'
											aria-label={'Remove ' + row.label}
											onClick={() => remove(row.historyId)}
										>
											<TbX />
										</button>
									)}
								</div>
							</div>
						))}
					</div>
				</div>
			)}
		</form>
	);
}
