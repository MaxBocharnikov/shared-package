import {Tokens} from './Tokens';
import {getPlatformAdapter} from '../adapter';

export enum EAjaxType {
    GET = 'GET',
    POST = 'POST',
    PUT = 'PUT',
    DELETE = 'DELETE',
    PATCH = 'PATCH',
}

export interface IMessageResponse {
    successful?: boolean;
    code?: number;
    message: string;
}

export interface IPayloadResponse<T> {
    successful: boolean;
    payload: T;
}

export enum ERefreshTokenPayloadKeys {
    jwt = 'jwt',
    refreshToken = 'refresh_token',
    expiredAt = 'expires_at',
}

export interface IRefreshAuthTokenResponseItem {
    key: ERefreshTokenPayloadKeys;
    value: string;
}

export interface IResolveResp<Success = IMessageResponse, Error = IMessageResponse> {
    statusCode: number;
    data?: Success;
    errorData?: Error;
}

export interface IAjaxResult<T> {
    result: T;
}

interface IFetchHeaders {
    [key: string]: string;
}

export class Fetch<DefaultSuccess = any, DefaultError = Error> {
    private readonly queryUrl: string = '';
    private static readonly refreshUrl: string = '/api/v1.0/auth/refresh';
    private method: EAjaxType = EAjaxType.GET;
    private headers: IFetchHeaders | null = null;
    protected returnSource: boolean = false;
    private atTokenIncluded: boolean = true;
    protected cache: RequestCache | null = null;
    private abortSignal: AbortSignal | null = null;

    public constructor(queryUrl: string, abortSignal?: AbortSignal) {
        const apiUrl = getPlatformAdapter().api.getBaseUrl();
        this.queryUrl = `${apiUrl}${queryUrl}`;
        if(abortSignal) {
            this.abortSignal = abortSignal;
        }
    }

    public addHeaders(values: IFetchHeaders): this {
        this.headers = {...this.headers || {}, ...values};
        return this;
    }

    public disableAtToken(): this {
        this.atTokenIncluded = false;
        return this;
    }

    public setCache(value: RequestCache): this {
        this.cache = value;
        return this;
    }

    public get<SuccessResp = DefaultSuccess, ErrorResp = DefaultError>(params?: object): Promise<IResolveResp<SuccessResp, ErrorResp>> {
        this.method = EAjaxType.GET;
        return this.query<SuccessResp, ErrorResp>(params);
    }

    public post<SuccessResp = DefaultSuccess, ErrorResp = DefaultError>(data?: object, json: boolean = true): Promise<IResolveResp<SuccessResp, ErrorResp>> {
        this.method = EAjaxType.POST;
        return this.query<SuccessResp, ErrorResp>(data, json);
    }

    public put<SuccessResp = DefaultSuccess, ErrorResp = DefaultError>(data?: object, json: boolean = true): Promise<IResolveResp<SuccessResp, ErrorResp>> {
        this.method = EAjaxType.PUT;
        return this.query<SuccessResp, ErrorResp>(data, json);
    }

    public patch<SuccessResp = DefaultSuccess, ErrorResp = DefaultError>(data?: object, json: boolean = true): Promise<IResolveResp<SuccessResp, ErrorResp>> {
        this.method = EAjaxType.PATCH;
        return this.query<SuccessResp, ErrorResp>(data, json);
    }

    public delete<SuccessResp = DefaultSuccess, ErrorResp = DefaultError>(data?: object, json: boolean = true): Promise<IResolveResp<SuccessResp, ErrorResp>> {
        this.method = EAjaxType.DELETE;
        return this.query<SuccessResp, ErrorResp>(data, json);
    }

    public async downloadFile(fileName: string): Promise<any> {
        this.method = EAjaxType.GET;
        this.returnSource = true;
        const result = await this.query<any>();
        const {data, errorData} = result;
        if (data && !errorData) {
            const blob = await data.blob();
            await getPlatformAdapter().fileDownload.downloadFile(blob, fileName);
        }
        return result;
    }

    private async query<SuccessResp = DefaultSuccess, ErrorResp = DefaultError>(queryData?: Record<string, any>, json?: boolean, isAfterRefreshing?: boolean): Promise<IResolveResp<SuccessResp, ErrorResp>> {
        const addUrl: string = this.method === EAjaxType.GET && queryData
            ? `/?${new URLSearchParams(queryData).toString()}`
            : '';
        if (this.method !== EAjaxType.GET && queryData && json) {
            this.addHeaders({'Content-Type': 'application/json'});
        }
        if (this.atTokenIncluded && await Tokens.doesTokenExist()) {
            this.addHeaders({'Authorization': `Bearer ${await Tokens.getToken()}`});
        }
        const fullUrl = `${this.queryUrl}${addUrl}`;
        const response = await fetch(fullUrl, {
            method: this.method,
            credentials: 'include',
            signal: this.abortSignal,
            ...this.headers ? {headers: this.headers} : {},
            ...this.cache ? {cache: this.cache} : {},
            ...this.method !== EAjaxType.GET && queryData ?
                {
                    body: json
                        ? JSON.stringify(queryData)
                        : Object.entries(queryData).reduce(function (res, [key, value]) {
                            res.append(key, value);
                            return res;
                        }, new FormData())
                }
                : {}
        });
        if (response.status === 401 && !isAfterRefreshing && this.atTokenIncluded) {
            const refreshResponse = await Fetch.refreshAuthToken();
            const {data} = refreshResponse;
            if (data?.successful) {
                return this.query(queryData, json, true);
            }
        }
        let resp;
        let parsingError: boolean = false;
        try {
            if (this.returnSource) {
                resp = response;
            } else {
                resp = await response.json();
            }
        } catch (error) {
            console.error(`[Fetch] JSON parse error for ${fullUrl}:`, error);
            console.error(`[Fetch] Response status: ${response.status}, Content-Type: ${response.headers.get('content-type')}`);
            parsingError = true;
        }
        if (parsingError) {
            // Если не удалось распарсить JSON, возвращаем ошибку с информацией
            return {
                statusCode: response.status,
                errorData: {
                    message: `Failed to parse response from ${fullUrl}. Expected JSON but received ${response.headers.get('content-type') || 'unknown content type'}`,
                    code: response.status,
                } as any,
            };
        }
        return {
            statusCode: response.status,
            ...response.status === 200 ? {data: resp} : {errorData: resp},
        };
    }

    public static async refreshAuthToken(): Promise<IResolveResp<IPayloadResponse<IRefreshAuthTokenResponseItem[]>, IMessageResponse>> {
        const refreshToken = Tokens.getRefreshToken();
        if(refreshToken) {
            const result = await new Fetch<
                IPayloadResponse<IRefreshAuthTokenResponseItem[]>, IMessageResponse
            >(Fetch.refreshUrl).disableAtToken().post({refresh_token: refreshToken});
            const {data} = result;
            if(data && data.successful) {
                const payload = data.payload;
                Fetch.handleAuthInfo(payload);
                return result;
            } else {
                setTimeout(() => {
                    getPlatformAdapter().navigation.goToLoginPage();
                }, 1500)
                return Promise.reject(new Error('Сессия истекла...'));
            }
        } else {
            setTimeout(() => {
                getPlatformAdapter().navigation.goToLoginPage();
            }, 1500)
            return Promise.reject(new Error('Сессия истекла...'));
        }
    }

    public static handleAuthInfo(tokens: IRefreshAuthTokenResponseItem[]): void {
        const tokensValidationSchema = new Map<ERefreshTokenPayloadKeys, boolean>([
            [ERefreshTokenPayloadKeys.jwt, false],
            [ERefreshTokenPayloadKeys.refreshToken, false],
            [ERefreshTokenPayloadKeys.expiredAt, false],
        ]);
        tokens.forEach(token => {
            Fetch.setupAuthInfoItemToLocalStorage(token);
            tokensValidationSchema.set(token.key, true)
        });
        if(Array.from(tokensValidationSchema.values()).some(val => !val)) {
            throw new Error('Не найдены токены в ответе сервера');
        }
    }

    private static setupAuthInfoItemToLocalStorage(token: IRefreshAuthTokenResponseItem): void {
       const {key, value} = token;
        switch (key) {
            case ERefreshTokenPayloadKeys.jwt:
                Tokens.setToken(value);
                break;

            case ERefreshTokenPayloadKeys.refreshToken:
                Tokens.setRefreshToken(value);
                break;

            case ERefreshTokenPayloadKeys.expiredAt:
                Tokens.setExpiresAt(value);
                break;
        }
    }
}
