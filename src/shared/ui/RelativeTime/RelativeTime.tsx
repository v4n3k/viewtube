'use client';

import { formatDateAgo } from '@/shared/lib/format';
import { useMountTime } from '@/shared/lib/time';

export function RelativeTime({
	date,
	className,
}: {
	date: string | Date;
	className?: string;
}) {
	const mountedAt = useMountTime();
	const timestamp = typeof date === 'string' ? new Date(date) : date;

	if (!Number.isFinite(timestamp.getTime())) {
		return <span className={className}>Invalid date</span>;
	}

	return (
		<time className={className} dateTime={timestamp.toISOString()}>
			{formatDateAgo(timestamp, mountedAt)}
		</time>
	);
}
