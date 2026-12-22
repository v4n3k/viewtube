import { getServerSession } from '@/entities/session/server';
import { PATH_GENERATORS } from '@/shared/config/routes';
import { redirect } from 'next/navigation';
import type { ReactNode } from 'react';
import { SessionGuard } from './SessionGuard';

// Shared layouts persist across navigations. Check each protected page.
export async function ProtectedPage({
	children,
	needsChannel = true,
}: {
	children: ReactNode;
	needsChannel?: boolean;
}) {
	const session = await getServerSession();

	if (session === null) {
		redirect(PATH_GENERATORS.signIn());
	}

	if (session && needsChannel && !session.channelId) {
		redirect(PATH_GENERATORS.createChannel());
	}

	return <SessionGuard needsChannel={needsChannel}>{children}</SessionGuard>;
}
