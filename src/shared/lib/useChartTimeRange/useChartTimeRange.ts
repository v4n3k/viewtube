'use client';

import { useState } from 'react';

export type TimeRange = '24h' | '7d' | '30d' | '90d' | 'All time';
const day = 24 * 60 * 60 * 1000;

export function chartInterval(range: TimeRange, createdAt: Date, now: number) {
	const hourly = range === '24h';
	const today = new Date(now).setUTCHours(0, 0, 0, 0);
	const end = hourly ? now : today + day;
	const start = hourly
		? end - day
		: range === 'All time'
			? new Date(createdAt).setUTCHours(0, 0, 0, 0)
			: end - parseInt(range, 10) * day;
	return {
		startDate: new Date(start).toISOString(),
		endDate: new Date(end).toISOString(),
		granularity: hourly ? ('hour' as const) : ('day' as const),
	};
}

export function useChartTimeRange(createdAt: Date, now: number) {
	const age = Math.max(0, Math.ceil((now - createdAt.getTime()) / day));
	const [selectedRange, setSelectedRange] = useState<TimeRange>(() =>
		age >= 90 ? '90d' : age >= 30 ? '30d' : age >= 7 ? '7d' : '24h',
	);
	return {
		selectedRange,
		setSelectedRange,
		age,
		interval: chartInterval(selectedRange, createdAt, now),
	};
}
