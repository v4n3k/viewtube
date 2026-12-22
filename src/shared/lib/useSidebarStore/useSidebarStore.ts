import { create } from 'zustand';

export type UseSidebarStore = {
	isSidebarExpanded: boolean;
	setExpanded: (expanded: boolean) => void;
	toggleSidebar: () => void;
};

export const useSidebarStore = create<UseSidebarStore>(set => ({
	isSidebarExpanded: true,
	setExpanded: isSidebarExpanded => set({ isSidebarExpanded }),
	toggleSidebar: () =>
		set(state => ({
			isSidebarExpanded: !state.isSidebarExpanded,
		})),
}));
