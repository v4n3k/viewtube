import { signInSchema } from '@/features/auth/signIn/model/types';
import { signUpSchema } from '@/features/auth/signUp/model/types';
import { createChannelFormSchema } from '@/features/channel/createChannel/model/createChannelFormSchema';
import { channelPlaceholder } from '@/shared/ui/Avatar/channelPlaceholder';
import { describe, expect, it } from 'vitest';

describe('channel names', () => {
	it.each([signUpSchema.shape.login, createChannelFormSchema.shape.name])(
		'accepts up to 50 Unicode characters after trimming',
		schema => {
			const name = '𐐀'.repeat(50);
			expect(schema.parse(' ' + name + ' ')).toBe(name);
			expect(schema.safeParse(name + '1').success).toBe(false);
			expect(schema.safeParse('   ').success).toBe(false);
		},
	);

	it('still accepts longer legacy logins at sign-in', () => {
		expect(signInSchema.shape.login.safeParse('a'.repeat(60)).success).toBe(
			true,
		);
	});
});

describe('channel avatar', () => {
	it.each([
		['_alex', 'A'],
		['🎬ёлка', 'Ё'],
		['123user', '1'],
		['张伟', '张'],
		['こんにちは', 'こ'],
		['🚀١٢', '١'],
		['1️⃣e\u0301', 'É'],
		['ßabc', 'S'],
	])('uses the first letter or digit in %s', (name, initial) => {
		expect(decodeURIComponent(channelPlaceholder(1, name))).toContain(
			`>${initial}</text>`,
		);
	});

	it('uses the default icon for symbols alone', () => {
		expect(channelPlaceholder(1, '🎬___')).toBe('/avatar-placeholder.svg');
	});

	it('selects the color by channel ID, independent of the name', () => {
		const color = (id: number, name: string) =>
			decodeURIComponent(channelPlaceholder(id, name)).match(
				/fill="(#[0-9a-f]+)"/,
			)?.[1];
		expect(color(1, 'First')).toBe(color(1, 'Renamed'));
		expect(color(1, 'First')).not.toBe(color(2, 'First'));
	});
});
