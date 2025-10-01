# BSV Audio NFT Media Player - Data Models & Type Definitions

**Version**: 1.0  
**Date**: 2025-10-01  
**Related**: ARCHITECTURE.md

---

## Table of Contents

1. [Overview](#overview)
2. [Core Type Definitions](#core-type-definitions)
3. [Wallet Types](#wallet-types)
4. [NFT Types](#nft-types)
5. [Player Types](#player-types)
6. [API Types](#api-types)
7. [Context Types](#context-types)
8. [Utility Types](#utility-types)
9. [Implementation Guide](#implementation-guide)

---

## 1. Overview

This document defines all TypeScript interfaces and types used throughout the BSV Audio NFT Media Player application. These types ensure type safety and provide clear contracts for data structures across the application.

### File Location

All type definitions should be created in the `/types` directory:

```
types/
├── index.ts           # Main export file
├── wallet.types.ts    # Wallet-related types
├── nft.types.ts       # NFT-related types
├── player.types.ts    # Player-related types
├── api.types.ts       # API response types
└── common.types.ts    # Common utility types
```

---

## 2. Core Type Definitions

### types/index.ts

```typescript
/**
 * Central export file for all type definitions
 * Import types from here in application code
 */

// Re-export all types
export * from './wallet.types';
export * from './nft.types';
export * from './player.types';
export * from './api.types';
export * from './common.types';
```

---

## 3. Wallet Types

### types/wallet.types.ts

```typescript
/**
 * Wallet-related type definitions
 */

/**
 * Wallet addresses returned by Yours Wallet
 */
export interface WalletAddresses {
  /** Main BSV payment address (P2PKH) */
  bsv: string;
  
  /** Ordinals address for receiving/managing 1Sat Ordinals */
  ordinal: string;
  
  /** Identity address used for authentication */
  identity: string;
}

/**
 * Wallet public keys
 */
export interface WalletPublicKeys {
  /** BSV public key (hex string) */
  bsv: string;
  
  /** Ordinal public key (hex string) */
  ordinal: string;
  
  /** Identity public key (hex string) */
  identity: string;
}

/**
 * Wallet connection state
 */
export interface WalletState {
  /** Whether wallet is currently connected */
  isConnected: boolean;
  
  /** Loading state for connection operations */
  isLoading: boolean;
  
  /** Error message if connection failed */
  error: string | null;
  
  /** Wallet addresses (undefined if not connected) */
  addresses?: WalletAddresses;
  
  /** Wallet public keys (undefined if not connected) */
  publicKeys?: WalletPublicKeys;
  
  /** Timestamp of last connection */
  connectedAt?: number;
  
  /** Timestamp of last activity (for auto-disconnect) */
  lastActivity?: number;
}

/**
 * Yours Wallet instance from yours-wallet-provider
 */
export interface YoursWallet {
  /** Check if wallet is ready */
  isReady: boolean;
  
  /** Connect to wallet and request permission */
  connect: () => Promise<string>;
  
  /** Disconnect from wallet */
  disconnect: () => void;
  
  /** Check if currently connected */
  isConnected: () => Promise<boolean>;
  
  /** Get wallet addresses */
  getAddresses: () => Promise<{
    bsvAddress: string;
    ordAddress: string;
    identityAddress: string;
  }>;
  
  /** Get wallet public keys */
  getPubKeys: () => Promise<{
    bsvPubKey: string;
    ordPubKey: string;
    identityPubKey: string;
  }>;
  
  /** Sign transactions */
  getSignatures: (requests: SignatureRequest[]) => Promise<SignatureResult[]>;
  
  /** Event listener for account switching */
  on: (event: 'switchAccount', callback: () => void) => void;
}

/**
 * Signature request for transaction signing
 */
export interface SignatureRequest {
  prevTxid: string;
  outputIndex: number;
  inputIndex: number;
  satoshis: number;
  address: string;
  script?: string;
}

/**
 * Signature result from wallet
 */
export interface SignatureResult {
  sig: string;
  pubKey: string;
}

/**
 * Window interface extension for Yours Wallet
 */
declare global {
  interface Window {
    yours?: YoursWallet;
  }
}
```

---

## 4. NFT Types

### types/nft.types.ts

```typescript
/**
 * NFT-related type definitions
 */

/**
 * NFT attribute (trait)
 */
export interface NFTAttribute {
  trait_type: string;
  value: string | number | boolean;
  display_type?: 'number' | 'boost_number' | 'boost_percentage' | 'date';
}

/**
 * Royalty information
 */
export interface RoyaltyInfo {
  recipient: string;
  percentage: number;
}

/**
 * Complete Audio NFT metadata structure
 */
export interface AudioNFTMetadata {
  // ============ Core Identification ============
  /** Unique identifier (txid_vout format) */
  id: string;
  
  /** Transaction ID where ordinal was inscribed */
  txid: string;
  
  /** Output index in the transaction */
  vout: number;
  
  /** Ordinal number (unique satoshi identifier) */
  ordinal?: number;
  
  /** Origin outpoint (where first inscribed) */
  origin: string;
  
  /** Collection name (if part of a collection) */
  collection?: string;
  
  // ============ Audio Metadata ============
  /** Track title */
  title: string;
  
  /** Artist or creator name */
  artist?: string;
  
  /** Album name */
  album?: string;
  
  /** Track duration in seconds */
  duration?: number;
  
  /** Music genres */
  genre?: string[];
  
  /** Release year */
  year?: number;
  
  /** Track number in album */
  trackNumber?: number;
  
  // ============ File Information ============
  /** Content type (MIME type) - PRIMARY for audio detection */
  contentType: string;
  
  /** File size in bytes */
  contentLength?: number;
  
  /** File hash (for integrity verification) */
  hash?: string;
  
  // ============ Audio Source ============
  /** For on-chain data: base64 encoded audio content */
  content?: string;
  
  /** For off-chain data: HTTP/HTTPS URL to audio file */
  audioUrl?: string;
  
  /** IPFS hash if stored on IPFS */
  ipfsHash?: string;
  
  // ============ Visual Assets ============
  /** Album art or cover image URL */
  coverImage?: string;
  
  /** Cover image IPFS hash */
  coverImageIpfs?: string;
  
  // ============ Blockchain Data ============
  /** Current owner address */
  owner: string;
  
  /** Inscription timestamp (Unix timestamp) */
  timestamp?: number;
  
  /** Block height where inscribed */
  blockHeight?: number;
  
  // ============ Additional Metadata ============
  /** Description or notes */
  description?: string;
  
  /** Attributes/traits (for collections) */
  attributes?: NFTAttribute[];
  
  /** External URL (artist website, etc.) */
  externalUrl?: string;
  
  /** License information */
  license?: string;
  
  /** Royalty information */
  royalty?: RoyaltyInfo;
  
  // ============ Extensibility ============
  /** Allow additional fields for future extensions */
  [key: string]: any;
}

/**
 * NFT collection state
 */
export interface NFTState {
  /** Loading state for initial fetch */
  isLoading: boolean;
  
  /** Loading state for refresh operation */
  isRefreshing: boolean;
  
  /** Error message if fetch failed */
  error: string | null;
  
  /** Array of audio NFTs owned by user */
  nfts: AudioNFTMetadata[];
  
  /** Timestamp of last successful fetch */
  lastFetched: number | null;
  
  /** Number of NFTs loaded */
  totalCount: number;
}

/**
 * NFT filter options
 */
export interface NFTFilterOptions {
  /** Search query for title/artist */
  searchQuery?: string;
  
  /** Filter by genre */
  genre?: string[];
  
  /** Filter by collection */
  collection?: string;
  
  /** Filter by year range */
  yearRange?: {
    min?: number;
    max?: number;
  };
  
  /** Sort field */
  sortBy?: 'title' | 'artist' | 'timestamp' | 'duration';
  
  /** Sort order */
  sortOrder?: 'asc' | 'desc';
}

/**
 * Minimal required fields for audio NFT
 */
export interface MinimalAudioNFT {
  id: string;
  contentType: string;
  title: string;
  owner: string;
  
  // At least one audio source
  content?: string;
  audioUrl?: string;
  ipfsHash?: string;
}
```

---

## 5. Player Types

### types/player.types.ts

```typescript
/**
 * Audio player-related type definitions
 */

/**
 * Repeat mode options
 */
export type RepeatMode = 'none' | 'one' | 'all';

/**
 * Playback state
 */
export type PlaybackState = 'playing' | 'paused' | 'stopped' | 'loading' | 'error';

/**
 * Complete player state
 */
export interface PlayerState {
  // ============ Current Track ============
  /** Currently playing or loaded track */
  currentTrack: AudioNFTMetadata | null;
  
  /** Index of current track in queue */
  currentTrackIndex: number;
  
  // ============ Playback State ============
  /** Current playback state */
  playbackState: PlaybackState;
  
  /** Whether audio is currently playing */
  isPlaying: boolean;
  
  /** Whether audio is loading */
  isLoading: boolean;
  
  /** Current playback position in seconds */
  currentTime: number;
  
  /** Total duration of current track in seconds */
  duration: number;
  
  /** Volume level (0.0 to 1.0) */
  volume: number;
  
  /** Whether audio is muted */
  isMuted: boolean;
  
  /** Previous volume before muting (for unmute restoration) */
  previousVolume?: number;
  
  // ============ Queue Management ============
  /** Array of tracks in the play queue */
  queue: AudioNFTMetadata[];
  
  /** Array of previously played tracks (for 'previous' functionality) */
  history: AudioNFTMetadata[];
  
  /** Whether shuffle mode is enabled */
  shuffle: boolean;
  
  /** Repeat mode setting */
  repeat: RepeatMode;
  
  /** Original queue order (before shuffle) */
  originalQueue?: AudioNFTMetadata[];
  
  // ============ Error State ============
  /** Error message if playback failed */
  error: string | null;
  
  // ============ Metadata ============
  /** Timestamp when current track started playing */
  startedAt?: number;
  
  /** Whether user has interacted with player (for autoplay restrictions) */
  hasInteracted: boolean;
}

/**
 * Player controls interface
 */
export interface PlayerControls {
  /** Play current or specified track */
  play: (track?: AudioNFTMetadata) => Promise<void>;
  
  /** Pause current track */
  pause: () => void;
  
  /** Stop playback and reset */
  stop: () => void;
  
  /** Play next track in queue */
  next: () => void;
  
  /** Play previous track */
  previous: () => void;
  
  /** Seek to specific time position */
  seek: (time: number) => void;
  
  /** Set volume level */
  setVolume: (volume: number) => void;
  
  /** Toggle mute state */
  toggleMute: () => void;
  
  /** Toggle shuffle mode */
  toggleShuffle: () => void;
  
  /** Set repeat mode */
  setRepeat: (mode: RepeatMode) => void;
}

/**
 * Queue management interface
 */
export interface QueueManagement {
  /** Add track to end of queue */
  addToQueue: (track: AudioNFTMetadata) => void;
  
  /** Add multiple tracks to queue */
  addManyToQueue: (tracks: AudioNFTMetadata[]) => void;
  
  /** Remove track from queue by ID */
  removeFromQueue: (trackId: string) => void;
  
  /** Clear entire queue */
  clearQueue: () => void;
  
  /** Replace queue with new tracks */
  setQueue: (tracks: AudioNFTMetadata[]) => void;
  
  /** Move track to different position in queue */
  reorderQueue: (fromIndex: number, toIndex: number) => void;
  
  /** Play track at specific queue index */
  playAtIndex: (index: number) => void;
}

/**
 * Player event types
 */
export type PlayerEvent = 
  | 'play'
  | 'pause'
  | 'stop'
  | 'ended'
  | 'timeupdate'
  | 'volumechange'
  | 'loadstart'
  | 'loadeddata'
  | 'canplay'
  | 'error';

/**
 * Player event listener callback
 */
export type PlayerEventCallback = (event: PlayerEvent, data?: any) => void;
```

---

## 6. API Types

### types/api.types.ts

```typescript
/**
 * API-related type definitions
 */

/**
 * GorillaPool API UTXO response structure
 */
export interface GorillaPoolUTXO {
  txid: string;
  vout: number;
  outpoint: string;
  satoshis: number;
  accSats: number;
  owner: string;
  script: string;
  spend?: string;
  spend_height?: number;
  spend_idx?: number;
  origin?: {
    outpoint: string;
    data: {
      types: string[];
    };
    insc: {
      json?: string;
      text?: string;
      words?: string[];
    };
    file: {
      hash: string;
      size: number;
      type: string;
    };
  };
}

/**
 * API error response structure
 */
export interface APIErrorResponse {
  error: string;
  message: string;
  statusCode: number;
  details?: any;
}

/**
 * API request configuration
 */
export interface APIConfig {
  baseURL: string;
  timeout: number;
  maxRetries: number;
  retryDelay: number;
  headers?: Record<string, string>;
}

/**
 * Query options for ordinals API
 */
export interface OrdinalsQueryOptions {
  address: string;
  limit?: number;
  offset?: number;
  contentType?: string;
  sortBy?: 'timestamp' | 'ordinal';
  sortOrder?: 'asc' | 'desc';
}

/**
 * Ordinals API response
 */
export interface OrdinalsAPIResponse {
  success: boolean;
  address: string;
  total: number;
  limit: number;
  offset: number;
  ordinals: GorillaPoolUTXO[];
  error?: string;
}

/**
 * IPFS gateway configuration
 */
export interface IPFSGatewayConfig {
  gateways: string[];
  timeout: number;
  fallbackBehavior: 'sequential' | 'parallel';
}
```

---

## 7. Context Types

### types/context.types.ts

```typescript
/**
 * React Context type definitions
 */

import { 
  WalletState, 
  NFTState, 
  PlayerState, 
  PlayerControls, 
  QueueManagement,
  AudioNFTMetadata 
} from './index';

/**
 * Wallet Context value
 */
export interface WalletContextValue {
  /** Current wallet state */
  wallet: WalletState;
  
  /** Connect to Yours Wallet */
  connect: () => Promise<void>;
  
  /** Disconnect from wallet */
  disconnect: () => void;
  
  /** Refresh wallet data */
  refresh: () => Promise<void>;
  
  /** Derived state: is wallet connected */
  isConnected: boolean;
  
  /** Derived state: ordinal address */
  ordAddress: string | undefined;
  
  /** Derived state: BSV address */
  bsvAddress: string | undefined;
}

/**
 * NFT Context value
 */
export interface NFTContextValue {
  /** Current NFT collection state */
  nftState: NFTState;
  
  /** Fetch NFTs for connected wallet */
  fetchNFTs: () => Promise<void>;
  
  /** Refresh NFT collection */
  refreshNFTs: () => Promise<void>;
  
  /** Clear NFT collection */
  clearNFTs: () => void;
  
  /** Filter NFTs based on criteria */
  filterNFTs: (filters: NFTFilterOptions) => AudioNFTMetadata[];
  
  /** Search NFTs by query */
  searchNFTs: (query: string) => AudioNFTMetadata[];
  
  /** Derived state: audio NFTs array */
  audioNFTs: AudioNFTMetadata[];
  
  /** Derived state: has any NFTs */
  hasNFTs: boolean;
  
  /** Derived state: is loading */
  isLoading: boolean;
}

/**
 * Player Context value
 */
export interface PlayerContextValue extends PlayerControls, QueueManagement {
  /** Current player state */
  playerState: PlayerState;
  
  /** Derived state: current track */
  currentTrack: AudioNFTMetadata | null;
  
  /** Derived state: is playing */
  isPlaying: boolean;
  
  /** Derived state: can play next track */
  canPlayNext: boolean;
  
  /** Derived state: can play previous track */
  canPlayPrevious: boolean;
  
  /** Derived state: queue length */
  queueLength: number;
  
  /** Get formatted current time */
  formattedCurrentTime: string;
  
  /** Get formatted duration */
  formattedDuration: string;
  
  /** Get progress percentage (0-100) */
  progressPercentage: number;
}
```

---

## 8. Utility Types

### types/common.types.ts

```typescript
/**
 * Common utility type definitions
 */

/**
 * Cache entry structure
 */
export interface CacheEntry<T> {
  data: T;
  timestamp: number;
  ttl: number;
}

/**
 * Loading state wrapper
 */
export type LoadingState<T> = {
  data: T | null;
  isLoading: boolean;
  error: string | null;
};

/**
 * Async operation result
 */
export type AsyncResult<T, E = Error> = 
  | { success: true; data: T }
  | { success: false; error: E };

/**
 * Optional nullable type
 */
export type Maybe<T> = T | null | undefined;

/**
 * Deep partial (make all nested properties optional)
 */
export type DeepPartial<T> = {
  [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P];
};

/**
 * Make specific properties required
 */
export type RequireFields<T, K extends keyof T> = T & Required<Pick<T, K>>;

/**
 * Omit null and undefined from type
 */
export type NonNullable<T> = Exclude<T, null | undefined>;

/**
 * Extract function parameter types
 */
export type ParametersOf<T extends (...args: any) => any> = T extends (...args: infer P) => any ? P : never;

/**
 * Extract function return type
 */
export type ReturnTypeOf<T extends (...args: any) => any> = T extends (...args: any) => infer R ? R : never;

/**
 * Time duration in milliseconds
 */
export type Duration = number;

/**
 * Unix timestamp in milliseconds
 */
export type Timestamp = number;

/**
 * URL string
 */
export type URLString = string;

/**
 * Base64 encoded string
 */
export type Base64String = string;

/**
 * Hex encoded string
 */
export type HexString = string;
```

---

## 9. Implementation Guide

### 9.1 Creating Type Files

**Step 1**: Create the types directory structure

```bash
mkdir -p types
touch types/index.ts
touch types/wallet.types.ts
touch types/nft.types.ts
touch types/player.types.ts
touch types/api.types.ts
touch types/common.types.ts
```

**Step 2**: Copy the type definitions from this document to respective files

**Step 3**: Update tsconfig.json to include types directory

```json
{
  "compilerOptions": {
    "baseUrl": ".",
    "paths": {
      "@/*": ["./*"],
      "@types/*": ["./types/*"]
    }
  }
}
```

### 9.2 Using Types in Components

```typescript
// Import specific types
import { AudioNFTMetadata, PlayerState } from '@/types';

// Or import all types
import * as Types from '@/types';

// Use in component props
interface NFTCardProps {
  nft: AudioNFTMetadata;
  onPlay: (nft: AudioNFTMetadata) => void;
}

// Use in state
const [playerState, setPlayerState] = useState<PlayerState>({
  currentTrack: null,
  currentTrackIndex: -1,
  playbackState: 'stopped',
  isPlaying: false,
  // ... other fields
});
```

### 9.3 Type Guards

```typescript
/**
 * Check if NFT has required audio source
 */
export function hasAudioSource(nft: AudioNFTMetadata): nft is RequireFields<AudioNFTMetadata, 'audioUrl' | 'content' | 'ipfsHash'> {
  return !!(nft.audioUrl || nft.content || nft.ipfsHash);
}

/**
 * Check if value is an audio MIME type
 */
export function isAudioMimeType(mimeType: string): boolean {
  return mimeType.startsWith('audio/');
}

/**
 * Check if NFT is a valid audio NFT
 */
export function isValidAudioNFT(nft: any): nft is AudioNFTMetadata {
  return (
    typeof nft === 'object' &&
    nft !== null &&
    typeof nft.id === 'string' &&
    typeof nft.txid === 'string' &&
    typeof nft.contentType === 'string' &&
    isAudioMimeType(nft.contentType) &&
    hasAudioSource(nft)
  );
}
```

### 9.4 Type Assertions and Narrowing

```typescript
// Type assertion when you're certain of the type
const nft = data as AudioNFTMetadata;

// Type narrowing with conditional checks
if (nft.audioUrl) {
  // TypeScript knows audioUrl is string here
  const url: string = nft.audioUrl;
}

// Using type guards
if (isValidAudioNFT(data)) {
  // data is now typed as AudioNFTMetadata
  console.log(data.title);
}
```

### 9.5 Generic Type Usage

```typescript
// Generic cache service
class CacheService<T> {
  private cache = new Map<string, CacheEntry<T>>();
  
  get(key: string): T | null {
    const entry = this.cache.get(key);
    if (!entry) return null;
    
    if (Date.now() - entry.timestamp > entry.ttl) {
      this.cache.delete(key);
      return null;
    }
    
    return entry.data;
  }
  
  set(key: string, data: T, ttl: number = 5 * 60 * 1000): void {
    this.cache.set(key, {
      data,
      timestamp: Date.now(),
      ttl
    });
  }
}

// Usage
const nftCache = new CacheService<AudioNFTMetadata[]>();
nftCache.set('user_nfts', audioNFTs);
```

---

## Appendix: Type Validation Examples

### Runtime Type Validation

```typescript
import { z } from 'zod'; // Optional: Zod for runtime validation

// Zod schema for AudioNFTMetadata
const AudioNFTSchema = z.object({
  id: z.string(),
  txid: z.string(),
  vout: z.number(),
  origin: z.string(),
  title: z.string(),
  artist: z.string().optional(),
  contentType: z.string(),
  owner: z.string(),
  // ... other fields
});

// Validate at runtime
function validateAudioNFT(data: unknown): AudioNFTMetadata {
  return AudioNFTSchema.parse(data);
}

// Safe parsing (returns result instead of throwing)
function safeValidateAudioNFT(data: unknown): AsyncResult<AudioNFTMetadata> {
  const result = AudioNFTSchema.safeParse(data);
  
  if (result.success) {
    return { success: true, data: result.data };
  } else {
    return { success: false, error: result.error };
  }
}
```

---

## Revision History

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | 2025-10-01 | Architect | Initial data models documentation |

---

**Document Status**: READY FOR IMPLEMENTATION  
**Related Documents**: ARCHITECTURE.md, COMPONENTS.md  
**Next Step**: Create type definition files in `/types` directory