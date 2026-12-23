import { HttpError } from './httpClient';

export function isResourceUnavailableError(error: unknown) {
	return error instanceof HttpError && [401, 403, 404].includes(error.status);
}
