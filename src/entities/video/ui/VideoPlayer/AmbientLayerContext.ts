'use client';

import { createContext } from 'react';

export const AmbientLayerContext = createContext<{
	layer: HTMLDivElement | null;
	container: HTMLDivElement | null;
}>({ layer: null, container: null });
