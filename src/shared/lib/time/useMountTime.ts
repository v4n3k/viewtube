'use client';

import { useContext, useState } from 'react';
import { TimeContext } from './TimeProvider';

export function useMountTime() {
	const initialNow = useContext(TimeContext);
	const [mountedAt] = useState(() => initialNow ?? Date.now());

	return mountedAt;
}
