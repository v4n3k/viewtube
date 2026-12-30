const colors = [
	'#3659a5',
	'#6551a4',
	'#884282',
	'#a33861',
	'#af4040',
	'#a04d22',
	'#866012',
	'#487232',
	'#157252',
	'#0d706f',
	'#166887',
	'#485b78',
];

export function channelPlaceholder(channelId: number, name = '') {
	const initial = name
		.normalize()
		.match(/[\p{L}\p{Nd}](?!\uFE0F?\u20E3)\p{M}*/u)?.[0];
	if (!initial) return '/avatar-placeholder.svg';

	// Some letters expand to multiple characters when capitalized (ß → SS).
	const letter =
		initial.toUpperCase().match(/^[\p{L}\p{Nd}]\p{M}*/u)?.[0] ?? initial;
	const color = colors[channelId % colors.length];
	// Keep an image source so the channel transition can reuse currentSrc.
	const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
		<rect width="100" height="100" fill="${color}"/>
		<text x="50" y="50" dy=".35em" text-anchor="middle" fill="white" font-family="system-ui, sans-serif" font-size="52" font-weight="600">${letter}</text>
	</svg>`;
	return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}
