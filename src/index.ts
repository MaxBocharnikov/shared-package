export {
    initPlatformAdapter,
    getPlatformAdapter,
    isPlatformAdapterInitialized,
} from './adapter';

export type {
    IPlatformAdapter,
    IStorageAdapter,
    INavigationAdapter,
    IFileDownloadAdapter,
    IApiAdapter,
} from './adapter';

export * from './helpers';
export * from './interfaces';
export * from './store';