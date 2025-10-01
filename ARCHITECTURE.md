# BSV Audio NFT Media Player - Architecture Document

**Version**: 2.0  
**Date**: 2025-10-01  
**Status**: Design Phase  

---

## Table of Contents

1. [Executive Summary](#executive-summary)
2. [System Overview](#system-overview)
3. [Technology Stack](#technology-stack)
4. [Architecture Layers](#architecture-layers)
5. [Component Architecture](#component-architecture)
6. [Data Models](#data-models)
7. [State Management](#state-management)
8. [API Integration](#api-integration)
9. [Directory Structure](#directory-structure)
10. [Data Flow](#data-flow)
11. [Security Considerations](#security-considerations)
12. [Performance Optimization](#performance-optimization)
13. [Error Handling Strategy](#error-handling-strategy)
14. [Future Enhancements](#future-enhancements)

---

## 1. Executive Summary

The BSV Audio NFT Media Player is a web-based application that enables users to:
- Connect their Yours Wallet (BSV wallet with 1Sat Ordinals support)
- Discover and view their audio NFTs stored on the BSV blockchain
- Play audio NFTs directly in the browser
- Manage playlists and playback queue
- View NFT metadata (title, artist, album art, etc.)

**Key Architectural Decisions**:
- **Frontend Framework**: Next.js 14 (App Router) with React 18
- **Wallet Integration**: Yours Wallet via `yours-wallet-provider`
- **NFT Protocol**: 1Sat Ordinals (on-chain inscriptions)
- **Blockchain API**: GorillaPool 1Sat Ordinals API
- **State Management**: React Context API with custom hooks
- **Styling**: Tailwind CSS with responsive design
- **Language**: TypeScript for type safety

---

## 2. System Overview

### 2.1 High-Level Architecture

```
┌─────────────────────────────────────────────────────────┐
│                     User Interface                       │
│  ┌────────────┐  ┌────────────┐  ┌──────────────────┐  │
│  │  Wallet    │  │   Audio    │  │  Media Player    │  │
│  │  Connect   │  │  NFT List  │  │   Controls       │  │
│  └────────────┘  └────────────┘  └──────────────────┘  │
└─────────────────────────────────────────────────────────┘
                           ↓
┌─────────────────────────────────────────────────────────┐
│                   State Management                       │
│  ┌────────────┐  ┌────────────┐  ┌──────────────────┐  │
│  │  Wallet    │  │    NFT     │  │    Player        │  │
│  │  Context   │  │  Context   │  │    Context       │  │
│  └────────────┘  └────────────┘  └──────────────────┘  │
└─────────────────────────────────────────────────────────┘
                           ↓
┌─────────────────────────────────────────────────────────┐
│                    Service Layer                         │
│  ┌────────────┐  ┌────────────┐  ┌──────────────────┐  │
│  │  Wallet    │  │  Ordinals  │  │  Audio Player    │  │
│  │  Service   │  │  Service   │  │  Service         │  │
│  └────────────┘  └────────────┘  └──────────────────┘  │
└─────────────────────────────────────────────────────────┘
                           ↓
┌─────────────────────────────────────────────────────────┐
│                  External Services                       │
│  ┌────────────┐  ┌────────────┐  ┌──────────────────┐  │
│  │   Yours    │  │ GorillaPool│  │   IPFS Gateway   │  │
│  │   Wallet   │  │ Ordinals   │  │   (Optional)     │  │
│  │ Extension  │  │    API     │  │                  │  │
│  └────────────┘  └────────────┘  └──────────────────┘  │
└─────────────────────────────────────────────────────────┘
```

### 2.2 Core Features

1. **Wallet Authentication**
   - Detect Yours Wallet extension
   - Connect to wallet with user permission
   - Retrieve wallet addresses (BSV, Ordinal, Identity)
   - Maintain session state

2. **NFT Discovery**
   - Query ordinals owned by user's ordAddress
   - Filter for audio NFTs (MIME type: `audio/*`)
   - Parse and normalize metadata
   - Cache results for performance

3. **Audio Playback**
   - Extract playable audio URLs (on-chain, IPFS, HTTP)
   - HTML5 Audio API integration
   - Play/pause, seek, volume controls
   - Queue and playlist management
   - Display metadata (title, artist, album art)

4. **User Experience**
   - Loading states and skeleton screens
   - Error handling and user feedback
   - Responsive design (mobile and desktop)
   - Smooth animations and transitions

---

## 3. Technology Stack

### 3.1 Core Technologies

| Layer | Technology | Version | Purpose |
|-------|-----------|---------|---------|
| **Framework** | Next.js | 14.0.0 | React framework with App Router |
| **Runtime** | React | 18.2.0 | UI component library |
| **Language** | TypeScript | 5.0.0 | Type-safe JavaScript |
| **Styling** | Tailwind CSS | 3.3.0 | Utility-first CSS framework |
| **Build Tool** | Next.js Built-in | - | Webpack-based bundler |

### 3.2 BSV Blockchain Integration

| Library | Version | Purpose |
|---------|---------|---------|
| `yours-wallet-provider` | 3.7.0 | Yours Wallet React integration |
| `@bsv/sdk` | 1.1.15 | BSV blockchain utilities |

### 3.3 Additional Dependencies

| Library | Version | Purpose |
|---------|---------|---------|
| `jsonwebtoken` | 9.0.2 | JWT token generation (backend) |
| `cors` | 2.8.5 | CORS middleware (if needed) |

### 3.4 Development Tools

- **Package Manager**: npm/yarn/bun
- **Linting**: ESLint (Next.js default)
- **Formatting**: Prettier (recommended)
- **Version Control**: Git

---

## 4. Architecture Layers

### 4.1 Presentation Layer (UI Components)

**Responsibilities**:
- Render user interface
- Handle user interactions
- Display data from state
- Trigger state updates via context

**Components**:
- Layout components (Header, Footer, Sidebar)
- Wallet components (Connect button, wallet info display)
- NFT components (NFT card, NFT list, NFT grid)
- Player components (Player controls, progress bar, volume slider)
- Utility components (Loading spinner, error boundary, toast notifications)

### 4.2 State Management Layer

**Responsibilities**:
- Manage application state
- Provide state to components via React Context
- Handle state updates and side effects

**Contexts**:
- **WalletContext**: Wallet connection state, addresses, authentication
- **NFTContext**: Audio NFT collection, loading state, errors
- **PlayerContext**: Current track, playback state, queue, volume

### 4.3 Service Layer

**Responsibilities**:
- Business logic implementation
- External API communication
- Data transformation and validation

**Services**:
- **WalletService**: Yours Wallet integration, connection management
- **OrdinalsService**: Query ordinals from GorillaPool API, metadata parsing
- **AudioService**: Audio URL extraction, playback management
- **CacheService**: In-memory and localStorage caching

### 4.4 Data Layer

**Responsibilities**:
- Type definitions (TypeScript interfaces)
- Data models
- API response schemas

---

## 5. Component Architecture

### 5.1 Component Hierarchy

```
App (layout.tsx)
├── Providers (All Context Providers)
│   ├── YoursProvider (from yours-wallet-provider)
│   ├── WalletProvider (custom)
│   ├── NFTProvider (custom)
│   └── PlayerProvider (custom)
│
└── Page (page.tsx)
    ├── Header
    │   ├── Logo
    │   ├── WalletConnectButton
    │   └── WalletInfo (when connected)
    │
    ├── MainContent
    │   ├── WelcomeScreen (when not connected)
    │   │   └── WalletConnect
    │   │
    │   ├── AudioNFTLibrary (when connected)
    │   │   ├── LibraryHeader
    │   │   │   ├── SearchBar
    │   │   │   └── FilterControls
    │   │   ├── LoadingState
    │   │   ├── EmptyState
    │   │   ├── ErrorState
    │   │   └── NFTGrid
    │   │       └── NFTCard (multiple)
    │   │           ├── CoverImage
    │   │           ├── TrackInfo
    │   │           └── PlayButton
    │   │
    │   └── MediaPlayer
    │       ├── NowPlaying
    │       │   ├── CoverArt
    │       │   ├── TrackTitle
    │       │   └── ArtistName
    │       ├── PlayerControls
    │       │   ├── PlayPauseButton
    │       │   ├── NextButton
    │       │   ├── PreviousButton
    │       │   └── ShuffleButton
    │       ├── ProgressBar
    │       │   ├── CurrentTime
    │       │   ├── ProgressSlider
    │       │   └── Duration
    │       └── VolumeControl
    │           ├── VolumeIcon
    │           └── VolumeSlider
    │
    └── Footer
        └── AppInfo
```

### 5.2 Component Specifications

#### Core Components

**WalletConnect**
- **Props**: `onAuthSuccess?: (addresses) => void`
- **State**: `loading`, `error`, `isInstalled`
- **Functionality**: 
  - Detect Yours Wallet
  - Trigger connection flow
  - Handle success/error states
  - Redirect to install if not found

**NFTCard**
- **Props**: `nft: AudioNFTMetadata`, `onPlay: () => void`
- **State**: None (controlled by parent)
- **Functionality**:
  - Display NFT metadata
  - Show album art or placeholder
  - Play button interaction
  - Hover effects

**MediaPlayer**
- **Props**: None (uses PlayerContext)
- **State**: Managed by PlayerContext
- **Functionality**:
  - Play/pause current track
  - Seek to position
  - Volume adjustment
  - Next/previous track navigation
  - Display current track info

**AudioNFTLibrary**
- **Props**: None (uses NFTContext)
- **State**: Managed by NFTContext
- **Functionality**:
  - Display grid of audio NFTs
  - Handle loading/empty/error states
  - Search and filter (Phase 2 enhancement)

---

## 6. Data Models

### 6.1 TypeScript Interfaces

```typescript
/**
 * Wallet State
 */
export interface WalletState {
  isConnected: boolean;
  isLoading: boolean;
  error: string | null;
  addresses: {
    bsv?: string;
    ordinal?: string;
    identity?: string;
  };
  publicKeys: {
    bsv?: string;
    ordinal?: string;
    identity?: string;
  };
}

/**
 * Audio NFT Metadata
 */
export interface AudioNFTMetadata {
  // Core identification
  id: string;                    // Unique identifier (txid_vout)
  txid: string;                  // Transaction ID
  vout: number;                  // Output index
  ordinal?: number;              // Ordinal number
  origin: string;                // Origin outpoint
  
  // Audio metadata
  title: string;                 // Track title
  artist?: string;               // Artist/creator
  album?: string;                // Album name
  duration?: number;             // Duration in seconds
  genre?: string[];              // Music genres
  year?: number;                 // Release year
  trackNumber?: number;          // Track number in album
  
  // File information
  contentType: string;           // MIME type (e.g., "audio/mpeg")
  contentLength?: number;        // File size in bytes
  hash?: string;                 // File hash
  
  // Audio source (one of these will be present)
  content?: string;              // Base64 encoded audio data
  audioUrl?: string;             // HTTP/HTTPS URL
  ipfsHash?: string;             // IPFS hash
  
  // Visual assets
  coverImage?: string;           // Album art URL
  coverImageIpfs?: string;       // Album art IPFS hash
  
  // Blockchain data
  owner: string;                 // Current owner address
  timestamp?: number;            // Inscription timestamp
  blockHeight?: number;          // Block height
  
  // Additional metadata
  description?: string;
  attributes?: NFTAttribute[];
  externalUrl?: string;
  license?: string;
  
  // Extensibility
  [key: string]: any;
}

/**
 * NFT Attribute
 */
export interface NFTAttribute {
  trait_type: string;
  value: string | number | boolean;
  display_type?: 'number' | 'boost_number' | 'boost_percentage' | 'date';
}

/**
 * NFT Collection State
 */
export interface NFTState {
  isLoading: boolean;
  isRefreshing: boolean;
  error: string | null;
  nfts: AudioNFTMetadata[];
  lastFetched: number | null;
}

/**
 * Audio Player State
 */
export interface PlayerState {
  // Current track
  currentTrack: AudioNFTMetadata | null;
  currentTrackIndex: number;
  
  // Playback state
  isPlaying: boolean;
  isLoading: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  isMuted: boolean;
  
  // Queue management
  queue: AudioNFTMetadata[];
  history: AudioNFTMetadata[];
  shuffle: boolean;
  repeat: 'none' | 'one' | 'all';
  
  // Error state
  error: string | null;
}

/**
 * API Response Types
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
 * Cache Entry
 */
export interface CacheEntry<T> {
  data: T;
  timestamp: number;
  ttl: number;
}
```

---

## 7. State Management

### 7.1 React Context Architecture

```typescript
/**
 * Wallet Context
 */
interface WalletContextValue {
  // State
  wallet: WalletState;
  
  // Actions
  connect: () => Promise<void>;
  disconnect: () => void;
  
  // Derived state
  isConnected: boolean;
  ordAddress: string | undefined;
}

/**
 * NFT Context
 */
interface NFTContextValue {
  // State
  nftState: NFTState;
  
  // Actions
  fetchNFTs: () => Promise<void>;
  refreshNFTs: () => Promise<void>;
  clearNFTs: () => void;
  
  // Derived state
  audioNFTs: AudioNFTMetadata[];
  hasNFTs: boolean;
}

/**
 * Player Context
 */
interface PlayerContextValue {
  // State
  playerState: PlayerState;
  
  // Playback controls
  play: (track?: AudioNFTMetadata) => Promise<void>;
  pause: () => void;
  stop: () => void;
  next: () => void;
  previous: () => void;
  seek: (time: number) => void;
  
  // Queue management
  addToQueue: (track: AudioNFTMetadata) => void;
  removeFromQueue: (trackId: string) => void;
  clearQueue: () => void;
  setQueue: (tracks: AudioNFTMetadata[]) => void;
  
  // Volume controls
  setVolume: (volume: number) => void;
  toggleMute: () => void;
  
  // Settings
  toggleShuffle: () => void;
  setRepeat: (mode: 'none' | 'one' | 'all') => void;
  
  // Derived state
  currentTrack: AudioNFTMetadata | null;
  canPlayNext: boolean;
  canPlayPrevious: boolean;
}
```

### 7.2 Context Provider Structure

```typescript
// app/providers/index.tsx

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <YoursProvider>
      <WalletProvider>
        <NFTProvider>
          <PlayerProvider>
            {children}
          </PlayerProvider>
        </NFTProvider>
      </WalletProvider>
    </YoursProvider>
  );
}
```

---

## 8. API Integration

### 8.1 GorillaPool Ordinals API

**Base URL**: `https://ordinals.gorillapool.io`

**Primary Endpoint**:
```
GET /api/txos/address/{address}/sync
```

**Response Handling**:
```typescript
class OrdinalsAPIClient {
  private baseURL = 'https://ordinals.gorillapool.io';
  private timeout = 10000;
  private maxRetries = 3;
  
  async fetchOrdinalsByAddress(
    address: string
  ): Promise<AudioNFTMetadata[]> {
    const url = `${this.baseURL}/api/txos/address/${address}/sync`;
    
    const response = await this.fetchWithRetry(url);
    const utxos: GorillaPoolUTXO[] = await response.json();
    
    // Filter for audio ordinals
    const audioUTXOs = utxos.filter(
      utxo => utxo.origin?.file?.type?.startsWith('audio/')
    );
    
    // Transform to AudioNFTMetadata
    return audioUTXOs.map(this.transformUTXOToNFT);
  }
  
  private transformUTXOToNFT(utxo: GorillaPoolUTXO): AudioNFTMetadata {
    const metadata = utxo.origin?.insc?.json
      ? JSON.parse(utxo.origin.insc.json)
      : {};
    
    return {
      id: utxo.origin?.outpoint || `${utxo.txid}_${utxo.vout}`,
      txid: utxo.txid,
      vout: utxo.vout,
      origin: utxo.origin?.outpoint || '',
      title: metadata.title || 'Untitled',
      artist: metadata.artist,
      album: metadata.album,
      contentType: utxo.origin?.file?.type || 'audio/mpeg',
      contentLength: utxo.origin?.file?.size,
      hash: utxo.origin?.file?.hash,
      owner: utxo.owner,
      coverImage: metadata.coverImage || metadata.image,
      description: metadata.description,
      // ... additional fields
    };
  }
}
```

### 8.2 Audio URL Extraction

```typescript
class AudioURLService {
  async getPlayableURL(nft: AudioNFTMetadata): Promise<string> {
    // Priority 1: HTTP/HTTPS URL
    if (nft.audioUrl?.startsWith('http')) {
      return nft.audioUrl;
    }
    
    // Priority 2: IPFS
    if (nft.ipfsHash) {
      return this.getIPFSURL(nft.ipfsHash);
    }
    
    // Priority 3: On-chain base64 data
    if (nft.content) {
      return this.createDataURL(nft.content, nft.contentType);
    }
    
    throw new Error('No playable audio URL found');
  }
  
  private getIPFSURL(hash: string): string {
    const gateways = [
      'https://ipfs.io',
      'https://cloudflare-ipfs.com',
      'https://dweb.link'
    ];
    
    // Try first gateway, implement fallback in error handling
    return `${gateways[0]}/ipfs/${hash}`;
  }
  
  private createDataURL(base64: string, mimeType: string): string {
    return `data:${mimeType};base64,${base64}`;
  }
}
```

---

## 9. Directory Structure

```
wallet_integration_prototype/
├── app/
│   ├── layout.tsx                 # Root layout with providers
│   ├── page.tsx                   # Home page
│   ├── globals.css                # Global styles
│   │
│   ├── providers/                 # Context providers
│   │   ├── index.tsx              # Combined providers export
│   │   ├── WalletProvider.tsx     # Wallet state management
│   │   ├── NFTProvider.tsx        # NFT collection management
│   │   └── PlayerProvider.tsx     # Audio player management
│   │
│   └── (routes)/                  # Future: Additional pages
│       ├── library/               # NFT library view
│       ├── player/                # Full-screen player
│       └── settings/              # User settings
│
├── components/                    # React components
│   ├── wallet/                    # Wallet-related components
│   │   ├── WalletConnect.tsx
│   │   ├── WalletInfo.tsx
│   │   └── WalletStatus.tsx
│   │
│   ├── nft/                       # NFT display components
│   │   ├── NFTCard.tsx
│   │   ├── NFTGrid.tsx
│   │   ├── NFTList.tsx
│   │   └── NFTDetails.tsx
│   │
│   ├── player/                    # Media player components
│   │   ├── MediaPlayer.tsx
│   │   ├── PlayerControls.tsx
│   │   ├── ProgressBar.tsx
│   │   ├── VolumeControl.tsx
│   │   ├── NowPlaying.tsx
│   │   └── Queue.tsx
│   │
│   ├── layout/                    # Layout components
│   │   ├── Header.tsx
│   │   ├── Footer.tsx
│   │   └── Sidebar.tsx
│   │
│   └── ui/                        # Reusable UI components
│       ├── Button.tsx
│       ├── LoadingSpinner.tsx
│       ├── ErrorMessage.tsx
│       ├── EmptyState.tsx
│       ├── Toast.tsx
│       └── Modal.tsx
│
├── lib/                           # Utility libraries and services
│   ├── services/                  # Business logic services
│   │   ├── wallet.service.ts      # Wallet operations
│   │   ├── ordinals.service.ts    # Ordinals API client
│   │   ├── audio.service.ts       # Audio URL handling
│   │   ├── player.service.ts      # Audio player logic
│   │   └── cache.service.ts       # Caching implementation
│   │
│   ├── hooks/                     # Custom React hooks
│   │   ├── useWallet.ts
│   │   ├── useNFTs.ts
│   │   ├── usePlayer.ts
│   │   └── useAudio.ts
│   │
│   ├── utils/                     # Utility functions
│   │   ├── metadata.ts            # Metadata parsing
│   │   ├── format.ts              # Formatting utilities
│   │   ├── validation.ts          # Validation helpers
│   │   └── constants.ts           # App constants
│   │
│   └── api/                       # API client implementations
│       ├── gorillapool.ts         # GorillaPool API client
│       └── ipfs.ts                # IPFS gateway client
│
├── types/                         # TypeScript type definitions
│   ├── wallet.types.ts
│   ├── nft.types.ts
│   ├── player.types.ts
│   └── api.types.ts
│
├── config/                        # Configuration files
│   ├── api.config.ts              # API endpoints and keys
│   ├── app.config.ts              # App-wide configuration
│   └── constants.ts               # Global constants
│
├── public/                        # Static assets
│   ├── images/
│   │   ├── logo.svg
│   │   ├── placeholder-cover.jpg
│   │   └── icons/
│   └── audio/
│       └── silence.mp3            # For testing
│
├── pages/                         # API routes (Next.js Pages)
│   └── api/
│       └── auth/
│           └── login.ts           # JWT authentication (if needed)
│
├── tests/                         # Test files
│   ├── unit/
│   ├── integration/
│   └── e2e/
│
├── docs/                          # Documentation
│   ├── ARCHITECTURE.md            # This file
│   ├── API.md                     # API documentation
│   ├── COMPONENTS.md              # Component documentation
│   └── DEPLOYMENT.md              # Deployment guide
│
├── .env.local.example             # Environment variables template
├── .gitignore
├── next.config.js                 # Next.js configuration
├── tailwind.config.js             # Tailwind CSS configuration
├── tsconfig.json                  # TypeScript configuration
├── package.json
└── README.md
```

---

## 10. Data Flow

### 10.1 Wallet Connection Flow

```mermaid
sequenceDiagram
    participant User
    participant UI
    participant WalletProvider
    participant YoursWallet
    participant API
    
    User->>UI: Click "Connect Wallet"
    UI->>WalletProvider: call connect()
    WalletProvider->>YoursWallet: wallet.connect()
    YoursWallet->>User: Request permission
    User->>YoursWallet: Approve
    YoursWallet->>WalletProvider: Return addresses
    WalletProvider->>API: Verify (optional)
    WalletProvider->>UI: Update state
    UI->>User: Show connected state
```

### 10.2 NFT Loading Flow

```mermaid
sequenceDiagram
    participant UI
    participant NFTProvider
    participant OrdinalsService
    participant GorillaPoolAPI
    participant Cache
    
    UI->>NFTProvider: Wallet connected
    NFTProvider->>Cache: Check cache
    alt Cache hit
        Cache->>NFTProvider: Return cached data
    else Cache miss
        NFTProvider->>OrdinalsService: fetchNFTs(ordAddress)
        OrdinalsService->>GorillaPoolAPI: GET /api/txos/address/{addr}
        GorillaPoolAPI->>OrdinalsService: Return UTXOs
        OrdinalsService->>OrdinalsService: Filter & transform
        OrdinalsService->>NFTProvider: Return AudioNFTs
        NFTProvider->>Cache: Store in cache
    end
    NFTProvider->>UI: Update state with NFTs
```

### 10.3 Audio Playback Flow

```mermaid
sequenceDiagram
    participant User
    participant UI
    participant PlayerProvider
    participant AudioService
    participant HTML5Audio
    
    User->>UI: Click play on NFT
    UI->>PlayerProvider: play(nft)
    PlayerProvider->>AudioService: getPlayableURL(nft)
    AudioService->>AudioService: Extract URL
    AudioService->>PlayerProvider: Return URL
    PlayerProvider->>HTML5Audio: Load audio
    HTML5Audio->>PlayerProvider: Ready to play
    PlayerProvider->>HTML5Audio: play()
    HTML5Audio->>User: Audio starts playing
    PlayerProvider->>UI: Update playback state
```

---

## 11. Security Considerations

### 11.1 Wallet Security

- **Never store private keys**: All key management handled by Yours Wallet extension
- **User consent required**: Every wallet interaction requires explicit user approval
- **Session management**: Use secure session tokens, auto-expire after inactivity
- **Address verification**: Always verify signatures server-side (if using backend auth)

### 11.2 API Security

- **HTTPS only**: All API calls must use HTTPS
- **Rate limiting**: Implement client-side rate limiting to avoid API abuse
- **Error handling**: Never expose sensitive error details to users
- **CORS**: Configure CORS properly for API endpoints

### 11.3 Content Security

- **URL validation**: Validate all audio URLs before loading
- **CSP headers**: Configure Content Security Policy to restrict resource loading
- **XSS prevention**: Sanitize all user-generated content
- **IPFS gateway trust**: Use reputable IPFS gateways only

---

## 12. Performance Optimization

### 12.1 Caching Strategy

```typescript
// Two-tier caching system

// 1. In-memory cache (fast, temporary)
class MemoryCache {
  private cache = new Map<string, CacheEntry<any>>();
  private ttl = 5 * 60 * 1000; // 5 minutes
  
  get<T>(key: string): T | null {
    const entry = this.cache.get(key);
    if (!entry) return null;
    
    if (Date.now() - entry.timestamp > entry.ttl) {
      this.cache.delete(key);
      return null;
    }
    
    return entry.data;
  }
  
  set<T>(key: string, data: T, ttl?: number): void {
    this.cache.set(key, {
      data,
      timestamp: Date.now(),
      ttl: ttl || this.ttl
    });
  }
}

// 2. LocalStorage cache (persistent, slower)
class PersistentCache {
  private prefix = 'bsv_audio_nft_';
  
  get<T>(key: string): T | null {
    const stored = localStorage.getItem(this.prefix + key);
    if (!stored) return null;
    
    try {
      const entry: CacheEntry<T> = JSON.parse(stored);
      
      if (Date.now() - entry.timestamp > entry.ttl) {
        this.remove(key);
        return null;
      }
      
      return entry.data;
    } catch {
      return null;
    }
  }
  
  set<T>(key: string, data: T, ttl: number = 30 * 60 * 1000): void {
    const entry: CacheEntry<T> = {
      data,
      timestamp: Date.now(),
      ttl
    };
    
    localStorage.setItem(this.prefix + key, JSON.stringify(entry));
  }
  
  remove(key: string): void {
    localStorage.removeItem(this.prefix + key);
  }
}
```

### 12.2 Image Optimization

- Use Next.js Image component for album art
- Lazy load images outside viewport
- Provide placeholder images while loading
- Compress images appropriately

### 12.3 Code Splitting

- Lazy load player components until needed
- Split vendor bundles for better caching
- Use dynamic imports for heavy components

### 12.4 Audio Preloading

- Preload next track in queue
- Use audio sprites for UI sounds (if any)
- Implement progressive loading for large files

---

## 13. Error Handling Strategy

### 13.1 Error Types

```typescript
// Custom error classes
export class WalletNotFoundError extends Error {
  constructor() {
    super('Yours Wallet extension not found');
    this.name = 'WalletNotFoundError';
  }
}

export class WalletConnectionError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'WalletConnectionError';
  }
}

export class NFTFetchError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'NFTFetchError';
  }
}

export class AudioLoadError extends Error {
  constructor(trackId: string, message: string) {
    super(`Failed to load audio for ${trackId}: ${message}`);
    this.name = 'AudioLoadError';
  }
}
```

### 13.2 Error Handling Pattern

```typescript
// Context-level error handling
async function safeExecute<T>(
  operation: () => Promise<T>,
  errorHandler: (error: Error) => void
): Promise<T | null> {
  try {
    return await operation();
  } catch (error) {
    if (error instanceof Error) {
      errorHandler(error);
    } else {
      errorHandler(new Error('Unknown error occurred'));
    }
    return null;
  }
}

// Usage in provider
const fetchNFTs = async () => {
  setNFTState(prev => ({ ...prev, isLoading: true, error: null }));
  
  const result = await safeExecute(
    () => ordinalsService.fetchOrdinalsByAddress(ordAddress!),
    (error) => {
      setNFTState(prev => ({
        ...prev,
        isLoading: false,
        error: getUserFriendlyMessage(error)
      }));
    }
  );
  
  if (result) {
    setNFTState(prev => ({
      ...prev,
      isLoading: false,
      nfts: result,
      lastFetched: Date.now()
    }));
  }
};
```

### 13.3 User-Friendly Error Messages

```typescript
function getUserFriendlyMessage(error: Error): string {
  switch (error.name) {
    case 'WalletNotFoundError':
      return 'Please install Yours Wallet to continue';
    
    case 'WalletConnectionError':
      return 'Failed to connect to wallet. Please try again.';
    
    case 'NFTFetchError':
      return 'Unable to load your audio NFTs. Please check your connection.';
    
    case 'AudioLoadError':
      return 'This audio file could not be loaded. It may be unavailable.';
    
    default:
      return 'An unexpected error occurred. Please try again.';
  }
}
```

---

## 14. Future Enhancements

### Phase 2 Features (Post-MVP)

1. **Advanced Search & Filtering**
   - Search by title, artist, album
   - Filter by genre, year, duration
   - Sort by various criteria

2. **Playlist Management**
   - Create custom playlists
   - Save playlists to localStorage
   - Share playlists (read-only URLs)

3. **Social Features**
   - View other users' collections (if public)
   - Like and comment on tracks
   - Share tracks on social media

4. **Enhanced Audio Features**
   - Equalizer controls
   - Audio visualizations
   - Crossfade between tracks
   - Gapless playback

5. **NFT Marketplace Integration**
   - View NFT market prices
   - List NFTs for sale
   - Purchase new audio NFTs

6. **Mobile App**
   - React Native version
   - Offline playback support
   - Background audio

7. **Advanced Analytics**
   - Play count tracking
   - Listening habits analytics
   - Most played tracks

8. **Multi-Wallet Support**
   - Support additional BSV wallets (HandCash, RelayX)
   - Wallet switching
   - Multi-account management

### Technical Debt to Address

- Add comprehensive unit tests
- Implement E2E testing with Playwright
- Add performance monitoring (Sentry, etc.)
- Implement CI/CD pipeline
- Add internationalization (i18n)
- Improve accessibility (WCAG 2.1 AA)

---

## Appendix A: Mermaid Diagrams

### Component Interaction Diagram

```mermaid
graph TD
    A[App Layout] --> B[Providers]
    B --> C[Page]
    C --> D[Header]
    C --> E[Main Content]
    C --> F[Footer]
    
    D --> G[WalletConnect]
    D --> H[WalletInfo]
    
    E --> I[NFT Library]
    E --> J[Media Player]
    
    I --> K[NFT Grid]
    K --> L[NFT Card]
    
    J --> M[Player Controls]
    J --> N[Progress Bar]
    J --> O[Volume Control]
    
    B -.-> P[WalletContext]
    B -.-> Q[NFTContext]
    B -.-> R[PlayerContext]
    
    G -.-> P
    H -.-> P
    I -.-> Q
    J -.-> R
```

---

## Revision History

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | 2024-XX-XX | Initial | Basic prototype structure |
| 2.0 | 2025-10-01 | Architect | Complete architecture redesign with Phase 1 research integration |

---

**Document Status**: APPROVED FOR IMPLEMENTATION  
**Next Phase**: Phase 2 - Task 2.2 (Initialize/validate project repository setup)