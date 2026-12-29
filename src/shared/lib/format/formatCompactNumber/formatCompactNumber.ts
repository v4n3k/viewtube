const compactNumberFormatter = new Intl.NumberFormat('en-US', {
	notation: 'compact',
	maximumFractionDigits: 1,
});

export const formatCompactNumber = (number: number) =>
	compactNumberFormatter.format(number);
