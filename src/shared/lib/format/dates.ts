export const formatDate = (date: Date): string => {
	const formattedDate = date.toLocaleDateString('en-GB', {
		day: 'numeric',
		month: 'short',
		year: 'numeric',
	});

	return formattedDate;
};

export const formatDateAgo = (date: string | Date, now: number): string => {
	const timestamp =
		typeof date === 'string' ? Date.parse(date) : date.getTime();
	if (!Number.isFinite(timestamp)) {
		return 'Invalid date';
	}

	const seconds = Math.floor((now - timestamp) / 1000);

	const intervals = [
		{ label: 'year', seconds: 31536000 },
		{ label: 'month', seconds: 2592000 },
		{ label: 'day', seconds: 86400 },
		{ label: 'hour', seconds: 3600 },
		{ label: 'minute', seconds: 60 },
		{ label: 'second', seconds: 1 },
	];

	for (const interval of intervals) {
		const count = Math.floor(seconds / interval.seconds);
		if (count >= 1) {
			return `${count} ${interval.label}${count !== 1 ? 's' : ''} ago`;
		}
	}

	return 'just now';
};
