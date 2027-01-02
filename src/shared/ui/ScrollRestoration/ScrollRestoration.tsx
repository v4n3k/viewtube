'use client';

import { PATH_GENERATORS } from '@/shared/config/routes';
import { usePathname, useSearchParams } from 'next/navigation';
import { type ReactNode, useLayoutEffect, useRef } from 'react';

export function ScrollRestoration({
	className,
	children,
}: {
	className?: string;
	children: ReactNode;
}) {
	const containerRef = useRef<HTMLDivElement>(null);
	const returning = useRef(false);
	const pathname = usePathname();
	const params = new URLSearchParams(useSearchParams()?.toString());
	// Sorting changes the order of the current channel's videos in place.
	if (pathname?.startsWith(PATH_GENERATORS.channels() + '/'))
		params.delete('sort');
	const key = pathname + '?' + params.toString();
	const positions = useRef(new Map<string, number>());

	useLayoutEffect(() => {
		function markHistory() {
			returning.current = true;
		}
		window.addEventListener('popstate', markHistory);
		return () => window.removeEventListener('popstate', markHistory);
	}, []);
	useLayoutEffect(() => {
		const container = containerRef.current;
		if (!container) return;
		const saved = positions.current;
		const target = returning.current ? (saved.get(key) ?? 0) : 0;
		returning.current = false;
		let position = target;
		let restoring = target > 0;
		const observer = new ResizeObserver(restore);
		function restore() {
			if (!container) return;
			container.scrollTop = target;
			if (container.scrollTop >= target) {
				restoring = false;
				observer.disconnect();
			}
		}
		function stop() {
			restoring = false;
			observer.disconnect();
		}
		const remember = () => {
			if (!restoring) position = container.scrollTop;
		};
		if (target && container.firstElementChild)
			observer.observe(container.firstElementChild);
		restore();
		container.addEventListener('scroll', remember, { passive: true });
		container.addEventListener('wheel', stop, { passive: true });
		container.addEventListener('touchstart', stop, { passive: true });
		return () => {
			saved.set(key, position);
			observer.disconnect();
			container.removeEventListener('scroll', remember);
			container.removeEventListener('wheel', stop);
			container.removeEventListener('touchstart', stop);
		};
	}, [key]);
	return (
		<div ref={containerRef} className={className}>
			{children}
		</div>
	);
}
