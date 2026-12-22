export const formatDuration = (durationInSeconds: number): string => {
	const hours = Math.floor(durationInSeconds / 3600);
	const minutes = Math.floor((durationInSeconds % 3600) / 60);
	const seconds = durationInSeconds % 60;

	const numberFormatter = new Intl.NumberFormat('en-US', {
		minimumIntegerDigits: 2,
		useGrouping: false,
	});

	let formattedDuration = '';

	if (hours > 0) {
		formattedDuration += `${hours}:${numberFormatter.format(minutes)}:`;
	} else {
		formattedDuration += `${minutes}:`;
	}

	formattedDuration += numberFormatter.format(seconds);

	return formattedDuration;
};

export const formatViews = (views: number): string => {
	const numberFormat = new Intl.NumberFormat('en-US', {
		notation: 'compact',
		compactDisplay: 'short',
	});

	return numberFormat.format(views);
};
