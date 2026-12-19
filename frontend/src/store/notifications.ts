import { create } from 'zustand';

export type Notice = { id: number; message: string; tone: 'success' | 'error' };

type NoticeState = {
  notices: readonly Notice[];
  push: (message: string, tone?: Notice['tone']) => void;
  dismiss: (id: number) => void;
};

let nextId = 1;

/** Czyste przejścia stanu — łatwe do przetestowania bez Reacta. */
export const addNotice = (notices: readonly Notice[], notice: Notice): readonly Notice[] => [...notices, notice];
export const removeNotice = (notices: readonly Notice[], id: number): readonly Notice[] =>
  notices.filter((n) => n.id !== id);

export const useNotifications = create<NoticeState>()((set) => ({
  notices: [],
  push: (message, tone = 'success') =>
    set((state) => ({ notices: addNotice(state.notices, { id: nextId++, message, tone }) })),
  dismiss: (id) => set((state) => ({ notices: removeNotice(state.notices, id) })),
}));

/** Skróty do użycia poza komponentami (np. w obsłudze błędów). */
export const notify = {
  success: (message: string) => useNotifications.getState().push(message, 'success'),
  error: (message: string) => useNotifications.getState().push(message, 'error'),
};
