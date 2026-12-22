'use client';

import { useSession } from '@/entities/session';
import { PATH_GENERATORS } from '@/shared/config/routes';
import { errors } from '@/shared/lib/errors';
import { CircularLoader } from '@/shared/ui';
import { useRouter } from 'next/navigation';
import { Fragment, useEffect, type ReactNode } from 'react';

export function SessionGuard({
	children,
	needsChannel,
}: {
	children: ReactNode;
	needsChannel: boolean;
}) {
	const { session, isError, refetch } = useSession();
	const router = useRouter();

	const target =
		session === null
			? PATH_GENERATORS.signIn()
			: session && needsChannel && !session.channelId
				? PATH_GENERATORS.createChannel()
				: null;

	useEffect(() => {
		if (target) router.replace(target);
	}, [router, target]);

	if (session === undefined && isError) {
		return <button onClick={() => refetch()}>Retry session check</button>;
	}

	if (!session || target) return <CircularLoader />;
	
	return (
		<>
			{isError && (
				<p role='status'>
					{errors.sessionRefresh}{' '}
					<button onClick={() => refetch()}>Retry</button>
				</p>
			)}
			<Fragment key={session.userId}>{children}</Fragment>
		</>
	);
}
