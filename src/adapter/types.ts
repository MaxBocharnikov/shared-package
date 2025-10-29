export interface IStorageAdapter {
    getItem(key: string): Promise<string | null> | string | null;
    setItem(key: string, value: string): Promise<void> | void;
    removeItem(key: string): Promise<void> | void;
}
export interface INavigationAdapter {
    goToLoginPage(): void;
}

export interface IFileDownloadAdapter {
    downloadFile(blob: Blob, fileName: string): Promise<void>;
}

export interface IApiAdapter {
    getBaseUrl(): string;
}

export interface IPlatformAdapter {
    storage: IStorageAdapter;
    navigation: INavigationAdapter;
    fileDownload: IFileDownloadAdapter;
    api: IApiAdapter;
}