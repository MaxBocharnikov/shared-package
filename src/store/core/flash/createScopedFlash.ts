import {IFlashItem} from './useFlashStore';
import {flash as coreFlash} from './flash';

export function createScopedFlash(scope: string) {
    return {
        info: (opts: Partial<IFlashItem> = {}) =>
            coreFlash.info(scope, opts),

        success: (opts: Partial<IFlashItem> = {}) =>
            coreFlash.success(scope, opts),

        warning: (opts: Partial<IFlashItem> = {}) =>
            coreFlash.warning(scope, opts),

        error: (opts: Partial<IFlashItem> = {}) =>
            coreFlash.error(scope, opts),

        neutral: (opts: Partial<IFlashItem> = {}) =>
            coreFlash. neutral(scope, opts),

        close: (id: string) => coreFlash.close(id),
    }
}