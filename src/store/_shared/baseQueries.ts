import {
    QueryKey,
    useInfiniteQuery,
    UseInfiniteQueryResult,
    useQuery,
    UseQueryOptions,
    UseQueryResult,
    InfiniteData, UseInfiniteQueryOptions, useQueryClient,
} from '@tanstack/react-query';

export enum EQueryCacheStrategy {
    SWR = 'stale-while-revalidate',
    CacheFirst = 'cache-first',
}

export function createUseQuery<
    T,
    P extends unknown[] = unknown[],
>(
    buildKey: (...params: P) => QueryKey,
    fetcher: (signal?: AbortSignal) => (...params: P) => Promise<T>,
    config?: {
        cacheStrategy?: EQueryCacheStrategy, //EQueryCacheStrategy.SWR by default
        baseOpts?: (...params: P) => Omit<
            UseQueryOptions<T, Error, T>,
            'queryKey' | 'queryFn'
        >,
    }
) {
    return function (
        ...params: P
    ): UseQueryResult<T, Error> {
        const queryClient = useQueryClient();
        const cacheConfig = getCacheConfig(config?.cacheStrategy || EQueryCacheStrategy.SWR);

        const baseOptions = config?.baseOpts ? config.baseOpts(...params) : {};
        const meta = (baseOptions as any)?.meta as { baseKey?: QueryKey } | undefined;
        const baseKey = meta?.baseKey;
        return useQuery<T>({
            queryKey: buildKey(...params),
            queryFn: ({ signal }) => {
                if (baseKey) {
                    return queryClient.fetchQuery({ //one network request for multiple caches
                        queryKey: baseKey,
                        queryFn: ({ signal: baseSignal }) => fetcher(baseSignal)(...params),
                    });
                }
                return fetcher(signal)(...params);
            },
            ...cacheConfig,
            //...config?.baseOpts || {},
            ...baseOptions
        });
    };
}

export function createUseInfiniteQuery<
    T,
    P extends unknown[] = unknown[],
    TResult = InfiniteData<T>,
    PageParam = number,
>(
    buildKey: (...params: P) => QueryKey,
    fetcher: (page: PageParam, signal?: AbortSignal) => (...params: P) => Promise<T>,
    getNextPageParam: (lastPage: T, allPages: T[]) => PageParam | undefined,
    initialPageParam: PageParam,
    config?: {
        cacheStrategy?: EQueryCacheStrategy; // EQueryCacheStrategy.SWR by default
        baseOpts?: (...params: P) => Omit<
            UseInfiniteQueryOptions<T, Error, TResult, QueryKey, PageParam>,
            'queryKey' | 'queryFn' | 'getNextPageParam' | 'initialPageParam'
        >;
    },
) {
    return function useInfiniteQueryWithParams(
        ...params: P
    ): UseInfiniteQueryResult<TResult, Error> {
        const cacheConfig = getCacheConfig(
            config?.cacheStrategy ?? EQueryCacheStrategy.SWR,
        );

        return useInfiniteQuery<T, Error, TResult, QueryKey, PageParam>({
            queryKey: buildKey(...params),
            queryFn: ({ pageParam, signal }) =>
                fetcher(pageParam as PageParam, signal)(...params),
            getNextPageParam,
            initialPageParam,
            ...cacheConfig,
            ...config?.baseOpts ? config.baseOpts(...params) : {}
        });
    };
}


function getCacheConfig(strategy: EQueryCacheStrategy): {gcTime?: number, staleTime?: number} {
    switch (strategy) {
        case EQueryCacheStrategy.SWR: //for data that is frequently updated
            return {
                staleTime: 0, //always updating data in background
                gcTime: 1000 * 60 * 5, //keep request in cache for 5 minutes
            };
        case EQueryCacheStrategy.CacheFirst: //for data rarely updated during the session
            return {
                staleTime: Infinity,
                gcTime: 1000 * 60 * 15, //keep request in cache for 15 minutes
            };
        default:
            return {};
    }
}