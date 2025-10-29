import { IPlatformAdapter } from './types';

let platformAdapter: IPlatformAdapter | null = null;

export function initPlatformAdapter(adapter: IPlatformAdapter): void {
    platformAdapter = adapter;
}

export function getPlatformAdapter(): IPlatformAdapter {
    if (!platformAdapter) {
        throw new Error(
            'Platform adapter is not initialized. ' +
            'Call initPlatformAdapter() before using shared modules.'
        );
    }
    return platformAdapter;
}


export function isPlatformAdapterInitialized(): boolean {
    return platformAdapter !== null;
}

export type {
    IPlatformAdapter,
    IStorageAdapter,
    INavigationAdapter,
    IFileDownloadAdapter,
    IApiAdapter
} from './types';