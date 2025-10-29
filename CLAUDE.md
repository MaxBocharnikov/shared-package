# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

`@tolkio/shared` is a TypeScript package containing shared modules for React and React Native applications. The package is distributed via `npm link` for local development and provides platform-agnostic utilities and services.

## Development Commands

```bash
# Build the package (compiles TypeScript to dist/)
tsc

# Link package for local development
npm link

# In consuming React/React Native projects
npm link @tolkio/shared
```

**Important**: The package.json currently has a circular build script (`"build": "npm run build"`). Use `tsc` directly to build.

## TypeScript Configuration

- **Target**: ES5 (broad compatibility)
- **Module**: ESNext
- **JSX**: react-jsx
- **Output**: `./dist` directory with declaration files, source maps, and declaration maps
- **Strict mode**: Enabled (except `noImplicitAny: false`)
- **Experimental decorators**: Enabled
- **Module resolution**: Node

## Package Distribution

The package exports the following from `src/index.ts`:
- Platform adapter functions: `initPlatformAdapter()`, `getPlatformAdapter()`, `isPlatformAdapterInitialized()`
- Platform adapter types: `IPlatformAdapter`, `IStorageAdapter`, `INavigationAdapter`, `IFileDownloadAdapter`
- Helper classes: `Tokens`, `ConfigService`, `EventEmitter`, `sharedEventEmitter`

## Architecture

### Adapter Pattern (Core Concept)

The package uses an **adapter pattern** to abstract platform-specific implementations, enabling the same code to work across React (web) and React Native (mobile) platforms.

**Adapter interfaces** (defined in `src/adapter/types.ts`):

- **`IStorageAdapter`**: Abstracts storage operations
  - Web: localStorage
  - React Native: AsyncStorage
  - Methods: `getItem()`, `setItem()`, `removeItem()` (can be sync or async)

- **`INavigationAdapter`**: Abstracts navigation
  - Web: React Router
  - React Native: React Navigation
  - Methods: `goToLoginPage(path: string)`

- **`IFileDownloadAdapter`**: Abstracts file download functionality
  - Methods: `downloadFile(blob: Blob, fileName: string)`

- **`IPlatformAdapter`**: Combines all adapters into a single interface

**Adapter initialization flow** (managed in `src/adapter/index.ts`):
1. Consuming applications must call `initPlatformAdapter(adapter)` with concrete implementations before using any shared modules
2. Shared modules call `getPlatformAdapter()` to access platform-specific functionality
3. Use `isPlatformAdapterInitialized()` to check initialization state
4. Attempting to use modules before initialization throws an error

### Shared Modules

**`Tokens` class** (`src/helpers/Tokens.ts`):
- Static utility class for managing authentication tokens
- Uses storage adapter for persistence
- Manages: access token (`tkn`), refresh token (`rtkn`), and expiration timestamp (`expires_at`)
- Methods: `setToken()`, `getToken()`, `setRefreshToken()`, `getRefreshToken()`, `setExpiresAt()`, `getExpiresAt()`, etc.
- Emits `setExpiresAt` event via `sharedEventEmitter` when expiration time is updated

**`ConfigService` class** (`src/helpers/ConfigService.ts`):
- Static utility for managing application configuration
- Fetches config from `/config.json` endpoint
- Provides periodic config update checking (default: 60 seconds)
- Methods: `getGlobalConfigData()`, `setGlobalConfigData()`, `fetchConfig()`, `checkForUpdates()`, `startUpdateAppCheck()`, `stopUpdateAppCheck()`
- Config keys: `API_HOST`, `API_HOST_WS`, `SENTRY_DSN`, `VER`
- Uses cross-platform global object detection (`window` in browser, `global` in React Native)

**`EventEmitter` class** (`src/helpers/EventEmitter.ts`):
- Simple cross-platform event emitter implementation
- Works in both browser and React Native environments
- Methods: `emit()`, `on()`, `off()`, `once()`, `removeAllListeners()`, `listenerCount()`
- `sharedEventEmitter` is a singleton instance for shared events across the application
- Used by `Tokens.setExpiresAt()` to notify listeners when token expiration changes

**`Fetch` class** (`src/helpers/Fetch.ts`):
- HTTP request wrapper with automatic token management and refresh
- Supports GET, POST, PUT, PATCH, DELETE methods
- Automatically includes auth token in headers (unless disabled via `disableAtToken()`)
- Handles 401 responses by automatically refreshing tokens and retrying
- Methods: `get()`, `post()`, `put()`, `patch()`, `delete()`, `downloadFile()`
- Uses ConfigService to determine API host (falls back to empty string in development)
- Uses navigation adapter for redirecting to login page on auth failure
- Uses file download adapter for platform-agnostic file downloads

### State Management Architecture

The package provides two types of state management:

**Server State (React Query)** (`src/store/_shared/baseQueries.ts`):
- `createUseQuery()`: Factory function for creating typed React Query hooks
  - Parameters: `buildKey` (query key builder), `fetcher` (data fetcher), `config` (cache strategy and options)
  - Supports two cache strategies via `EQueryCacheStrategy`:
    - `SWR` (stale-while-revalidate): Always refetches in background, 5-minute cache (default)
    - `CacheFirst`: Never refetches, 15-minute cache for rarely changing data
  - Supports `meta.baseKey` for deduplicating network requests across multiple cache entries
- `createUseInfiniteQuery()`: Factory for infinite scroll/pagination queries
  - Parameters: `buildKey`, `fetcher` (with page param), `getNextPageParam`, `initialPageParam`, `config`
- Example usage pattern in `src/store/projects/server/queries.ts`

**Client State (Zustand + Immer)** - Flash Notification System:
- **`useFlashStore`** (`src/store/core/flash/useFlashStore.ts`): Global Zustand store for notifications
  - Uses `immer` middleware for immutable updates
  - Manages notification list with auto-dismiss timers
  - Notification types: `info`, `success`, `warning`, `error`, `neutral`
  - Positions: `leftTop`, `rightTop`, `leftBottom`, `rightBottom`
  - Supports rich content: titles, descriptions, actions (accept/decline), progress bars, custom icons
- **`flash`** (`src/store/core/flash/index.ts`): Global flash notification API
  - Methods: `flash.info()`, `flash.success()`, `flash.warning()`, `flash.error()`, `flash.neutral()`, `flash.close()`
  - Each method takes a `scope` string (for filtering/routing) and options
- **`createScopedFlash()`** (`src/store/core/flash/createScopedFlash.ts`): Creates scope-bound flash instances
  - Returns flash API with pre-bound scope (useful for feature modules)
  - Example: `const projectsFlash = createScopedFlash('projects')` then call `projectsFlash.success(opts)`

### Store Organization Pattern

Stores are organized in `src/store/` by feature domain (e.g., `projects/`), each containing:
- **`server/`**: React Query hooks for server state
  - `queries.ts`: Query hook definitions using `createUseQuery()`
  - `api.ts`: API functions that use `Fetch` class
  - `index.ts`: Re-exports public query hooks
- **`client/`**: Client-side state (Zustand stores, scoped flash, local form state)
  - Example: `projectsFlash.ts` exports scoped flash instance
  - `index.ts`: Re-exports client utilities
- **`index.ts`**: Re-exports both server and client exports for the feature

## Peer Dependencies

Consuming applications must provide:
- `react` ^18.0.0
- `zustand` ^5.0.6 (state management)
- `immer` ^10.1.1 (immutable state updates)
- `uuid` ^11.0.0 (unique identifiers)
- `lodash` ^4.17.21 (utilities)
- `moment` ^2.30.1 (date handling)
- `@tanstack/react-query` ^5.81.5 (server state management)
- `@tanstack/react-query-devtools` ^5.82.0 (development tools)

## Known Issues

1. **Circular build script**: `package.json` has `"build": "npm run build"` instead of `"build": "tsc"`

## Guidelines for Adding New Shared Functionality

When implementing new shared functionality:

1. **Determine if platform-specific APIs are needed**:
   - If yes: Define an adapter interface in `src/adapter/types.ts` and add it to `IPlatformAdapter`
   - If no: Implement directly in shared modules

2. **Never import platform-specific libraries**:
   - Don't import: `react-router`, `react-navigation`, `@react-native-async-storage/async-storage`, etc.
   - Do depend on: adapter interfaces only

3. **Organize by domain/feature**:
   - Create new directories in `src/` for distinct features
   - Export public API through `src/index.ts`

4. **Avoid web-only globals**:
   - Don't use: `window`, `document`, `localStorage`, `sessionStorage`
   - Use: adapter interfaces, cross-platform utilities (like `EventEmitter`), or environment detection
   - For global object access: Use `typeof window !== 'undefined' ? window : global` pattern (see `ConfigService`)

5. **Event handling**:
   - For cross-platform events, use `sharedEventEmitter` instead of `document.dispatchEvent()`
   - Example: `sharedEventEmitter.emit('eventName', data)` and `sharedEventEmitter.on('eventName', callback)`

6. **Adding new data fetching (React Query)**:
   - Create feature store directory: `src/store/<feature>/`
   - Add `server/api.ts` with functions using `Fetch` class
   - Add `server/queries.ts` using `createUseQuery()` or `createUseInfiniteQuery()`
   - Choose cache strategy: `SWR` for frequently changing data, `CacheFirst` for static data
   - Export hooks from `server/index.ts`

7. **Adding notifications**:
   - Use global `flash` API for one-off notifications: `flash.success('scope', { title: 'Done!' })`
   - Create scoped flash for feature modules: `const myFlash = createScopedFlash('myFeature')`
   - Add to `client/` directory within feature store
   - Flash options: `title`, `description`, `closeInMs`, `position`, `actions`, `progressiveBarPercentage`, `iconId`