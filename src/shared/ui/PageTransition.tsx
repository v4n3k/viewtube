import { ViewTransition, type ReactNode } from 'react';

const pageMotion = {
	'open-video': 'watch',
	'sign-up': 'auth-forward',
	'sign-in': 'auth-back',
	default: 'page',
};

export function PageTransition({ children }: { children: ReactNode }) {
	return (
		<ViewTransition enter={pageMotion} exit={pageMotion} default='none'>
			{children}
		</ViewTransition>
	);
}
