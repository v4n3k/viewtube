'use client';

import { useSession } from '@/entities/session';
import { http } from '@/shared/api';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';

interface Suggestions {
	terms: string[];
	channels: { id: number; name: string; avatarUrl: string | null }[];
	videos: { id: number; title: string; previewUrl: string | null }[];
}

export function useSuggestions(term: string, open: boolean) {
	const [delayed, setDelayed] = useState('');
	useEffect(() => {
		const timer = setTimeout(() => setDelayed(term), 250);
		return () => clearTimeout(timer);
	}, [term]);
	const q = open && term === delayed && term.length >= 2 ? term : '';
	return useQuery({
		queryKey: ['search-suggestions', q],
		enabled: !!q,
		queryFn: ({ signal }) =>
			http.get<Suggestions>('/search/suggestions', { params: { q }, signal }),
		staleTime: 30000,
		retry: false,
	}).data;
}

type Entry = { id: number; term: string };
type Change = { term: string } | { remove?: number };
const path = '/search/history';
const storage = 'viewtube.search.history';

function guestHistory(): Entry[] {
	try {
		const history: unknown = JSON.parse(localStorage.getItem(storage) ?? '[]');
		if (Array.isArray(history))
			return history
				.filter(
					item => typeof item?.term === 'string' && typeof item.id === 'number',
				)
				.slice(0, 20);
	} catch {
		/* Storage may be disabled. */
	}
	return [];
}

export function useHistory(open: boolean) {
	const { session } = useSession();
	const client = useQueryClient();
	const queryKey = ['search-history', session?.userId ?? 'guest'];
	const history = useQuery({
		queryKey,
		enabled: open && session !== undefined,
		retry: false,
		queryFn: ({ signal }) =>
			session ? http.get<Entry[]>(path, { signal }) : guestHistory(),
	});
	const change = useMutation({
		scope: { id: 'search-history' },
		mutationFn: async (action: Change) => {
			if (session === undefined) return;
			if (session) {
				if ('term' in action) await http.post(path, action);
				else
					await http.delete(action.remove ? path + '/' + action.remove : path);
				return;
			}
			const current = guestHistory();
			const next =
				'term' in action
					? [
							{ id: Date.now(), term: action.term },
							...current.filter(
								item => item.term.toLowerCase() !== action.term.toLowerCase(),
							),
						].slice(0, 20)
					: current.filter(item => action.remove && item.id !== action.remove);
			localStorage.setItem(storage, JSON.stringify(next));
		},
		onSuccess: () => client.invalidateQueries({ queryKey }),
	});
	return {
		entries: session === undefined ? [] : (history.data ?? []),
		change: change.mutate,
	};
}
