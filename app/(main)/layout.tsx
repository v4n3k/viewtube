import { getServerSession } from '@/entities/session/server';
import { keys } from '@/shared/api';
import { getQueryClient } from '@/shared/lib';
import { dehydrate, HydrationBoundary } from '@tanstack/react-query';
import MainShell from './MainShell';

export default async function MainLayout({
	children,
}: {
	children: React.ReactNode;
}) {
	const client = getQueryClient();
	const session = await getServerSession();

	if (session !== undefined) {
		client.setQueryData(keys.session, session);
	}

	return (
		<HydrationBoundary state={dehydrate(client)}>
			<MainShell>{children}</MainShell>
		</HydrationBoundary>
	);
}
