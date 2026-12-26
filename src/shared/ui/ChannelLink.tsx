'use client';

import { useChannelLink } from '@/shared/lib/useChannelLink';
import {
	createContext,
	useContext,
	ViewTransition,
	type ComponentProps,
	type ReactNode,
} from 'react';
import { Avatar } from './Avatar';
import { Link } from './Link';

type ChannelLinkState = ReturnType<typeof useChannelLink>;
const ChannelLinkContext = createContext<ChannelLinkState | null>(null);

// The avatar and the name must select the same image, even for repeated channels.
export function ChannelLinkProvider({
	channelId,
	children,
}: {
	channelId: number;
	children: ReactNode;
}) {
	const value = useChannelLink(channelId);
	return <ChannelLinkContext value={value}>{children}</ChannelLinkContext>;
}

function useChannelLinkContext() {
	const value = useContext(ChannelLinkContext);
	if (!value) throw new Error('Missing ChannelLinkProvider');
	return value;
}

export function ChannelLink(
	props: Omit<
		ComponentProps<typeof Link>,
		'href' | 'onNavigate' | 'transitionTypes'
	>,
) {
	const { link } = useChannelLinkContext();
	return <Link variant='text' {...props} {...link} />;
}

export function ChannelAvatar(
	props: Omit<ComponentProps<typeof Avatar>, 'ref'>,
) {
	const { ref, transition } = useChannelLinkContext();
	return (
		<ViewTransition {...transition}>
			<Avatar {...props} ref={ref} />
		</ViewTransition>
	);
}
