import { QueryClient, type InfiniteData } from '@tanstack/react-query';
import { expect, it } from 'vitest';
import { updateRepliesCount } from '@/entities/comment/api/queries';
import type { RootCommentDTO } from '@/entities/comment/api/comment';
import { keys, type PaginatedResponse } from '@/shared/api';

it('updates the parent on a later page without changing cached DTOs or sibling threads', () => {
	const client = new QueryClient();
	const list = keys.commentList(17);
	const original: InfiniteData<PaginatedResponse<RootCommentDTO>> = {
		pages: [45, 70].map((id, index) => ({
			currentPage: index + 1,
			totalPages: 2,
			totalItems: 2,
			items: [
				{
					id,
					videoId: 17,
					text: 'Root',
					parentCommentId: null,
					channel: { id: 2, name: 'Channel', avatarUrl: null },
					createdAt: '2026-01-01T00:00:00Z',
					repliesCount: 0,
				},
			],
		})),
		pageParams: [1, 2],
	};
	client.setQueryData(list, original);
	client.setQueryData(keys.replies(17, 45), 'sibling');
	updateRepliesCount(client, 17, 70, 5);
	const updated = client.getQueryData<typeof original>(list)!;
	expect(updated.pages[0]).toBe(original.pages[0]);
	expect(updated.pages[1].items[0]).toEqual({
		...original.pages[1].items[0],
		repliesCount: 5,
	});
	expect(original.pages[1].items[0].repliesCount).toBe(0);
	expect(updated.pageParams).toEqual([1, 2]);
	expect(client.getQueryData(keys.replies(17, 45))).toBe('sibling');
});

it('removing a video clears only its roots and replies', () => {
	const client = new QueryClient();
	for (const id of [17, 18]) {
		client.setQueryData(keys.commentList(id), 'roots');
		client.setQueryData(keys.replies(id, 45), 'replies');
	}
	client.removeQueries({ queryKey: keys.comments(17) });
	expect(client.getQueryData(keys.commentList(17))).toBeUndefined();
	expect(client.getQueryData(keys.replies(17, 45))).toBeUndefined();
	expect(client.getQueryData(keys.commentList(18))).toBe('roots');
	expect(client.getQueryData(keys.replies(18, 45))).toBe('replies');
});
