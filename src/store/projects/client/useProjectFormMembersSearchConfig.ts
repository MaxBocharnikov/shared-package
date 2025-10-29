import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';

type State = {
    search: string | null;
};

type Actions = {
    setSearch: (text: string | null) => void;
    reset: () => void;
};

export const useProjectFormMembersSearchConfig = create<State & Actions>()(
    immer((set) => ({
        search: null,
        setSearch: (text) =>
            set((state) => {
                state.search = text;
            }),
        reset: () =>
            set((state) => {
                state.search = null;
            }),
    }))
);
