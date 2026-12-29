import { formatCompactNumber } from '@/shared/lib/format/formatCompactNumber';
import { expect, it } from 'vitest';

it.each([
	[0, '0'],
	[999, '999'],
	[1000, '1K'],
	[12300, '12.3K'],
	[999949, '999.9K'],
	[999950, '1M'],
	[1500000, '1.5M'],
] as const)('formats %i as %s', (count, expected) => {
	expect(formatCompactNumber(count)).toBe(expected);
});
