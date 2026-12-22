import { Theme } from './types';

export const getInitialThemeClient = (): Theme => {
	if (typeof window === 'undefined') {
		return 'light';
	}
	let storedTheme;
	try {
		storedTheme = localStorage.getItem('theme');
	} catch {
		return 'light';
	}
	if (storedTheme === 'light' || storedTheme === 'dark') {
		return storedTheme;
	}

	if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
		return 'dark';
	}

	return 'light';
};

export const applyThemeToDOM = (theme: Theme) => {
	if (typeof document !== 'undefined') {
		document.documentElement.setAttribute('data-theme', theme);
	}
};

export const saveThemeToLocalStorage = (theme: Theme) => {
	try {
		localStorage.setItem('theme', theme);
	} catch {
		/* Storage may be disabled. */
	}
};
