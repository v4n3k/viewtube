export function loadError(resource: string, error?: Error | null) {
	const message = 'Could not load ' + resource;
	return error?.message ? message + ': ' + error.message : message + '.';
}

export const errors = {
	signIn: 'Error signing in',
	signUp: 'Error signing up',
	deleteChannel: 'Error deleting channel',
	visibility: 'Failed to change visibility',
	videoUnavailable: 'Video unavailable.',
	channelUnavailable: 'Channel unavailable.',
	sessionCheck: 'Unable to check your session.',
	sessionRefresh: 'Unable to refresh your session.',
	playback:
		'This video could not be played. Try reloading the page or using another browser.',
} as const;
