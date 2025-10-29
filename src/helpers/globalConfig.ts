const getGlobalObject = (): any => {
    if (typeof window !== 'undefined') {
        return window;
    }
    if (typeof global !== 'undefined') {
        return global;
    }
    return {};
};

export enum EAppConfigKeys {
    API_HOST = 'API_HOST',
    API_HOST_WS = 'API_HOST_WS',
    SENTRY_DSN = 'SENTRY_DSN',
    VER = 'VER',
}

export type TGlobalConfigKeys = EAppConfigKeys;
export type TGlobalConfig = Record<TGlobalConfigKeys, string | number>;

export function getGlobalConfigData<T extends string | number = TGlobalConfigKeys>(): Partial<Record<T & TGlobalConfigKeys, string | number>> {
    const globalObj = getGlobalObject();
    return globalObj['config'] || {};
}

export function setGlobalConfigData<T extends string | number = TGlobalConfigKeys>(data: Partial<Record<T & TGlobalConfigKeys, string | number>>): void {
    const globalObj = getGlobalObject();
    globalObj['config'] = data;
}