import { Fetch, IResolveResp } from './Fetch';
import {
    getGlobalConfigData as _getGlobalConfigData,
    setGlobalConfigData as _setGlobalConfigData,
    TGlobalConfig,
    TGlobalConfigKeys,
    EAppConfigKeys
} from './globalConfig';

export { EAppConfigKeys, TGlobalConfigKeys, TGlobalConfig };

export class ConfigService {
    private static intervalId: ReturnType<typeof setInterval> | null = null;
    private static intervalTimeMs: number = 60000;

    public static getGlobalConfigData = _getGlobalConfigData;
    public static setGlobalConfigData = _setGlobalConfigData;

    public static fetchConfig(): Promise<IResolveResp<TGlobalConfig>>  {
        return new Fetch<TGlobalConfig>(`/config.json`).setCache('no-cache').get();
    }

    public static async checkForUpdates(onConfigDataChange: (data: TGlobalConfig) => void): Promise<void> {
        const result = await this.fetchConfig();
        if (result?.data) {
            const currentConfig = this.getGlobalConfigData();
            const hasChanges = Object.keys(EAppConfigKeys).some(key =>
                currentConfig?.[key] !== result.data?.[key]
            );
            if (hasChanges) {
                onConfigDataChange(result.data);
            }
        }
    }

    public static startUpdateAppCheck(onConfigDataChange: (data: TGlobalConfig) => void, intervalMs = this.intervalTimeMs): void {
        this.stopUpdateAppCheck();
        this.intervalId = setInterval(() => {
            this.checkForUpdates(onConfigDataChange);
        }, intervalMs);
    }

    public static stopUpdateAppCheck(): void {
        if (this.intervalId !== null) {
            clearInterval(this.intervalId);
            this.intervalId = null;
        }
    }
}