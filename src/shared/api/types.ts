export interface Session {
	userId: number;
	login: string;
	channelId: number | null;
}

export interface PaginationParams {
	page: number;
	limit: number;
}

export interface PaginatedResponse<T> {
	items: T[];
	currentPage: number;
	totalPages: number;
	totalItems: number;
}

export function nextPage(
	page: Pick<PaginatedResponse<unknown>, 'currentPage' | 'totalPages'>,
) {
	return page.currentPage < page.totalPages ? page.currentPage + 1 : undefined;
}
