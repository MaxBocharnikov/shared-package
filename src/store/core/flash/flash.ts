import { EFlashType, IFlashItem, useFlashStore } from './useFlashStore';

const flashState = () => useFlashStore.getState();

function push(
    type: EFlashType,
    scope: string,
    payload: Omit<IFlashItem, 'id' | 'type' | 'scope'> = {},
): void {
    flashState().add({ type, scope, ...payload });
}

export const flash = {
    info: (scope: string, opts: Partial<IFlashItem> = {}) =>
        push(EFlashType.info, scope, opts),

    success: (scope: string, opts: Partial<IFlashItem> = {}) =>
        push(EFlashType.success, scope, opts),

    warning: (scope: string, opts: Partial<IFlashItem> = {}) =>
        push(EFlashType.warning, scope, opts),

    error: (scope: string, opts: Partial<IFlashItem> = {}) =>
        push(EFlashType.error, scope, opts),

    neutral: (scope: string, opts: Partial<IFlashItem> = {}) =>
        push(EFlashType.neutral, scope, opts),

    close: (id: string) => flashState().remove(id),
};