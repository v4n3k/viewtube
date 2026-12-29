'use client';

import { usePathname } from 'next/navigation';
import { addTransitionType, startTransition, useEffect, useState } from 'react';

const mobileQuery = '(max-width: 760px)';

export function useSidebar() {
	const pathname = usePathname();
	const [isExpanded, setExpanded] = useState(true);

	useEffect(() => {
		const mobile = window.matchMedia(mobileQuery);
		const sync = () => setExpanded(!mobile.matches);

		if (mobile.matches) sync();

		mobile.addEventListener('change', sync);

		return () => mobile.removeEventListener('change', sync);
	}, [pathname]);

	function toggle() {
		startTransition(() => {
			addTransitionType('sidebar');
			if (!window.matchMedia(mobileQuery).matches) {
				addTransitionType('sidebar-resize');
			}
			setExpanded(expanded => !expanded);
		});
	}

	return { isExpanded, toggle };
}
