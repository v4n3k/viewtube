'use client';

import {
	createContext,
	useSyncExternalStore,
	type PropsWithChildren,
} from 'react';

export const TimeContext = createContext<number | null>(null);

const noopSubscribe = () => () => {};

export function TimeProvider({
	initialNow,
	children,
}: PropsWithChildren<{ initialNow: number }>) {
	// Only SSR and hydration share a clock. Later mounts use the browser clock.
	const now = useSyncExternalStore<number | null>(
		noopSubscribe,
		() => null,
		() => initialNow,
	);

	return <TimeContext value={now}>{children}</TimeContext>;
}
