import { getPlatformAdapter } from '../adapter';
import { sharedEventEmitter } from './EventEmitter';

export class Tokens {
    private static TOKEN_STORAGE_KEY = 'tkn';
    private static REFRESH_TOKEN_STORAGE_KEY = 'rtkn';
    private static EXPIRES_AT_STORAGE_KEY = 'expires_at';

    public static SET_EXPIRES_AT_STORAGE_EVENT_KEY = 'setExpiresAt';

    private static getStorageAdapter() {
        return getPlatformAdapter().storage;
    }

    public static async setToken(token: string): Promise<void> {
        await Tokens.getStorageAdapter().setItem(Tokens.TOKEN_STORAGE_KEY, token);
    }

    public static async clearToken(): Promise<void> {
        await Tokens.getStorageAdapter().removeItem(Tokens.TOKEN_STORAGE_KEY);
    }

    public static async getToken(): Promise<string | null> {
        return await Tokens.getStorageAdapter().getItem(Tokens.TOKEN_STORAGE_KEY);
    }

    public static async setRefreshToken(refreshToken: string): Promise<void> {
        await Tokens.getStorageAdapter().setItem(Tokens.REFRESH_TOKEN_STORAGE_KEY, refreshToken);
    }

    public static async clearRefreshToken(): Promise<void> {
        await Tokens.getStorageAdapter().removeItem(Tokens.REFRESH_TOKEN_STORAGE_KEY);
    }

    public static async getRefreshToken(): Promise<string | null> {
        return await Tokens.getStorageAdapter().getItem(Tokens.REFRESH_TOKEN_STORAGE_KEY);
    }

    public static async setExpiresAt(expiresAt: string): Promise<void> {
        await Tokens.getStorageAdapter().setItem(Tokens.EXPIRES_AT_STORAGE_KEY, expiresAt);
        sharedEventEmitter.emit(Tokens.SET_EXPIRES_AT_STORAGE_EVENT_KEY, expiresAt);
    }

    public static async clearExpiresAt(): Promise<void> {
        await Tokens.getStorageAdapter().removeItem(Tokens.EXPIRES_AT_STORAGE_KEY);
    }

    public static async getExpiresAt(): Promise<string | null> {
        return await Tokens.getStorageAdapter().getItem(Tokens.EXPIRES_AT_STORAGE_KEY);
    }

    public static async doesTokenExist(): Promise<boolean> {
        const token = await Tokens.getToken();
        return !!token;
    }
}