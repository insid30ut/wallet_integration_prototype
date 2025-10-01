# BSV Audio NFT Media Player - Component Specifications

**Version**: 1.0  
**Date**: 2025-10-01  
**Related**: ARCHITECTURE.md, DATA_MODELS.md

---

## Table of Contents

1. [Overview](#overview)
2. [Component Hierarchy](#component-hierarchy)
3. [Wallet Components](#wallet-components)
4. [NFT Components](#nft-components)
5. [Player Components](#player-components)
6. [Layout Components](#layout-components)
7. [UI Components](#ui-components)
8. [Provider Components](#provider-components)
9. [Implementation Checklist](#implementation-checklist)

---

## 1. Overview

This document provides detailed specifications for all React components in the BSV Audio NFT Media Player application. Each component includes:
- Purpose and responsibilities
- Props interface
- State management approach
- Key functionality
- Example implementation structure

### Design Principles

1. **Single Responsibility**: Each component has one clear purpose
2. **Composition**: Build complex UIs from smaller, reusable components
3. **Controlled vs Uncontrolled**: Prefer controlled components with state lifted to contexts
4. **Accessibility**: All components must be keyboard navigable and screen reader friendly
5. **Responsive**: All components adapt to mobile and desktop viewports

---

## 2. Component Hierarchy

```
App (app/layout.tsx)
└── Providers
    └── Page (app/page.tsx)
        ├── Header
        │   ├── Logo
        │   ├── WalletConnectButton
        │   └── WalletInfo
        │
        ├── Main
        │   ├── WelcomeScreen (not connected)
        │   │   └── WalletConnect
        │   │
        │   └── AudioNFTLibrary (connected)
        │       ├── LibraryHeader
        │       │   ├── SearchBar
        │       │   └── FilterControls
        │       │
        │       ├── LoadingState
        │       ├── EmptyState
        │       ├── ErrorState
        │       │
        │       └── NFTGrid
        │           └── NFTCard[]
        │               ├── CoverImage
        │               ├── TrackInfo
        │               └── PlayButton
        │
        └── MediaPlayer (sticky bottom)
            ├── NowPlaying
            │   ├── CoverArt
            │   ├── TrackTitle
            │   └── ArtistName
            │
            ├── PlayerControls
            │   ├── ShuffleButton
            │   ├── PreviousButton
            │   ├── PlayPauseButton
            │   ├── NextButton
            │   └── RepeatButton
            │
            ├── ProgressBar
            │   ├── CurrentTime
            │   ├── ProgressSlider
            │   └── Duration
            │
            └── VolumeControl
                ├── VolumeIcon
                └── VolumeSlider
```

---

## 3. Wallet Components

### 3.1 WalletConnect

**Location**: `components/wallet/WalletConnect.tsx`

**Purpose**: Primary wallet connection button and flow handler

**Props**:
```typescript
interface WalletConnectProps {
  /** Optional callback on successful connection */
  onSuccess?: (addresses: WalletAddresses) => void;
  
  /** Optional callback on connection error */
  onError?: (error: Error) => void;
  
  /** Button variant style */
  variant?: 'primary' | 'secondary' | 'outline';
  
  /** Custom class name */
  className?: string;
}
```

**State**: Uses WalletContext (no local state)

**Key Functionality**:
- Detect Yours Wallet extension presence
- Trigger connection flow
- Handle user approval/rejection
- Show appropriate states (loading, error, success)
- Redirect to Yours Wallet website if not installed

**Implementation Structure**:
```typescript
export default function WalletConnect({ 
  onSuccess, 
  onError, 
  variant = 'primary',
  className 
}: WalletConnectProps) {
  const { wallet, connect } = useWallet();
  
  const handleConnect = async () => {
    try {
      await connect();
      if (onSuccess && wallet.addresses) {
        onSuccess(wallet.addresses);
      }
    } catch (error) {
      if (onError && error instanceof Error) {
        onError(error);
      }
    }
  };
  
  if (!window.yours) {
    return (
      <Button onClick={() => window.open('https://yours.org', '_blank')}>
        Install Yours Wallet
      </Button>
    );
  }
  
  return (
    <Button 
      onClick={handleConnect}
      disabled={wallet.isLoading}
      variant={variant}
      className={className}
    >
      {wallet.isLoading ? 'Connecting...' : 'Connect Wallet'}
    </Button>
  );
}
```

### 3.2 WalletInfo

**Location**: `components/wallet/WalletInfo.tsx`

**Purpose**: Display connected wallet information

**Props**:
```typescript
interface WalletInfoProps {
  /** Show full address or truncated */
  showFullAddress?: boolean;
  
  /** Show balance (future feature) */
  showBalance?: boolean;
  
  /** Layout orientation */
  layout?: 'horizontal' | 'vertical';
}
```

**Key Functionality**:
- Display wallet addresses (truncated or full)
- Show connection status indicator
- Provide disconnect button
- Copy address to clipboard

**Implementation Structure**:
```typescript
export default function WalletInfo({ 
  showFullAddress = false,
  layout = 'horizontal' 
}: WalletInfoProps) {
  const { wallet, disconnect } = useWallet();
  
  if (!wallet.isConnected || !wallet.addresses) {
    return null;
  }
  
  const truncateAddress = (addr: string) => 
    `${addr.slice(0, 6)}...${addr.slice(-4)}`;
  
  return (
    <div className={`wallet-info ${layout}`}>
      <div className="address">
        <span className="label">Address:</span>
        <span className="value">
          {showFullAddress 
            ? wallet.addresses.ordinal 
            : truncateAddress(wallet.addresses.ordinal)}
        </span>
        <button onClick={() => copyToClipboard(wallet.addresses!.ordinal)}>
          Copy
        </button>
      </div>
      
      <Button onClick={disconnect} variant="secondary" size="small">
        Disconnect
      </Button>
    </div>
  );
}
```

### 3.3 WalletStatus

**Location**: `components/wallet/WalletStatus.tsx`

**Purpose**: Visual connection status indicator

**Props**:
```typescript
interface WalletStatusProps {
  /** Show status text */
  showText?: boolean;
  
  /** Size of status indicator */
  size?: 'small' | 'medium' | 'large';
}
```

**Key Functionality**:
- Visual connection status (connected/disconnected/connecting)
- Optional status text
- Color-coded indicator

---

## 4. NFT Components

### 4.1 NFTCard

**Location**: `components/nft/NFTCard.tsx`

**Purpose**: Display single audio NFT with metadata and controls

**Props**:
```typescript
interface NFTCardProps {
  /** NFT metadata to display */
  nft: AudioNFTMetadata;
  
  /** Callback when play button clicked */
  onPlay?: (nft: AudioNFTMetadata) => void;
  
  /** Whether this NFT is currently playing */
  isPlaying?: boolean;
  
  /** Card size variant */
  size?: 'small' | 'medium' | 'large';
  
  /** Show detailed metadata */
  showDetails?: boolean;
}
```

**Key Functionality**:
- Display cover art (with placeholder fallback)
- Show title, artist, album
- Play button with playing indicator
- Hover effects and animations
- Accessibility labels

**Implementation Structure**:
```typescript
export default function NFTCard({ 
  nft, 
  onPlay, 
  isPlaying = false,
  size = 'medium',
  showDetails = false 
}: NFTCardProps) {
  const handlePlay = () => {
    if (onPlay) {
      onPlay(nft);
    }
  };
  
  return (
    <div className={`nft-card ${size} ${isPlaying ? 'playing' : ''}`}>
      <div className="cover-art">
        <img 
          src={nft.coverImage || '/images/placeholder-cover.jpg'} 
          alt={`${nft.title} cover art`}
          loading="lazy"
        />
        
        <button 
          className="play-button"
          onClick={handlePlay}
          aria-label={isPlaying ? 'Pause' : 'Play'}
        >
          {isPlaying ? <PauseIcon /> : <PlayIcon />}
        </button>
      </div>
      
      <div className="track-info">
        <h3 className="title">{nft.title}</h3>
        {nft.artist && <p className="artist">{nft.artist}</p>}
        {showDetails && nft.album && <p className="album">{nft.album}</p>}
        {showDetails && nft.duration && (
          <p className="duration">{formatDuration(nft.duration)}</p>
        )}
      </div>
    </div>
  );
}
```

### 4.2 NFTGrid

**Location**: `components/nft/NFTGrid.tsx`

**Purpose**: Responsive grid layout for NFT cards

**Props**:
```typescript
interface NFTGridProps {
  /** Array of NFTs to display */
  nfts: AudioNFTMetadata[];
  
  /** Callback when NFT is selected for playback */
  onNFTSelect?: (nft: AudioNFTMetadata) => void;
  
  /** Grid columns configuration */
  columns?: {
    mobile: number;
    tablet: number;
    desktop: number;
  };
  
  /** Loading state */
  isLoading?: boolean;
}
```

**Key Functionality**:
- Responsive grid layout (1 col mobile, 2-3 col tablet, 3-4 col desktop)
- Virtualization for large collections (future optimization)
- Loading skeleton states
- Empty state handling

### 4.3 NFTDetails

**Location**: `components/nft/NFTDetails.tsx`

**Purpose**: Detailed view/modal for NFT metadata

**Props**:
```typescript
interface NFTDetailsProps {
  /** NFT to display details for */
  nft: AudioNFTMetadata;
  
  /** Whether modal is open */
  isOpen: boolean;
  
  /** Callback to close modal */
  onClose: () => void;
  
  /** Show blockchain information */
  showBlockchainInfo?: boolean;
}
```

**Key Functionality**:
- Full metadata display
- Large cover art
- Blockchain transaction details
- Attributes/traits display
- Share/link functionality

---

## 5. Player Components

### 5.1 MediaPlayer

**Location**: `components/player/MediaPlayer.tsx`

**Purpose**: Complete audio player UI (sticky bottom bar)

**Props**:
```typescript
interface MediaPlayerProps {
  /** Player position */
  position?: 'bottom' | 'floating';
  
  /** Show/hide player */
  visible?: boolean;
  
  /** Compact or expanded view */
  mode?: 'compact' | 'expanded';
}
```

**State**: Uses PlayerContext (no local state)

**Key Functionality**:
- Sticky bottom position
- Responsive layout (mobile/desktop)
- Contains all sub-components (NowPlaying, Controls, Progress, Volume)
- Collapsible on mobile
- Keyboard shortcuts

**Implementation Structure**:
```typescript
export default function MediaPlayer({ 
  position = 'bottom',
  visible = true,
  mode = 'compact'
}: MediaPlayerProps) {
  const { playerState, currentTrack } = usePlayer();
  
  if (!currentTrack || !visible) {
    return null;
  }
  
  return (
    <div className={`media-player ${position} ${mode}`}>
      <NowPlaying track={currentTrack} />
      <PlayerControls />
      <ProgressBar />
      <VolumeControl />
    </div>
  );
}
```

### 5.2 PlayerControls

**Location**: `components/player/PlayerControls.tsx`

**Purpose**: Play, pause, next, previous, shuffle, repeat controls

**Props**:
```typescript
interface PlayerControlsProps {
  /** Show all controls or minimal set */
  variant?: 'full' | 'minimal';
  
  /** Button size */
  size?: 'small' | 'medium' | 'large';
}
```

**Key Functionality**:
- Play/pause toggle
- Next/previous track
- Shuffle toggle
- Repeat mode cycle (none → one → all → none)
- Disabled states when unavailable
- Keyboard navigation

**Implementation Structure**:
```typescript
export default function PlayerControls({ 
  variant = 'full',
  size = 'medium' 
}: PlayerControlsProps) {
  const { 
    isPlaying, 
    play, 
    pause, 
    next, 
    previous, 
    toggleShuffle, 
    setRepeat,
    playerState,
    canPlayNext,
    canPlayPrevious
  } = usePlayer();
  
  const handlePlayPause = () => {
    if (isPlaying) {
      pause();
    } else {
      play();
    }
  };
  
  const handleRepeatToggle = () => {
    const modes: RepeatMode[] = ['none', 'one', 'all'];
    const currentIndex = modes.indexOf(playerState.repeat);
    const nextMode = modes[(currentIndex + 1) % modes.length];
    setRepeat(nextMode);
  };
  
  return (
    <div className={`player-controls ${variant} ${size}`}>
      {variant === 'full' && (
        <button 
          onClick={toggleShuffle}
          className={playerState.shuffle ? 'active' : ''}
          aria-label="Toggle shuffle"
        >
          <ShuffleIcon />
        </button>
      )}
      
      <button 
        onClick={previous}
        disabled={!canPlayPrevious}
        aria-label="Previous track"
      >
        <PreviousIcon />
      </button>
      
      <button 
        onClick={handlePlayPause}
        className="play-pause-button"
        aria-label={isPlaying ? 'Pause' : 'Play'}
      >
        {isPlaying ? <PauseIcon /> : <PlayIcon />}
      </button>
      
      <button 
        onClick={next}
        disabled={!canPlayNext}
        aria-label="Next track"
      >
        <NextIcon />
      </button>
      
      {variant === 'full' && (
        <button 
          onClick={handleRepeatToggle}
          className={playerState.repeat !== 'none' ? 'active' : ''}
          aria-label={`Repeat: ${playerState.repeat}`}
        >
          <RepeatIcon mode={playerState.repeat} />
        </button>
      )}
    </div>
  );
}
```

### 5.3 ProgressBar

**Location**: `components/player/ProgressBar.tsx`

**Purpose**: Display and control playback progress

**Props**:
```typescript
interface ProgressBarProps {
  /** Show time labels */
  showTime?: boolean;
  
  /** Bar height */
  height?: number;
  
  /** Allow seeking */
  seekable?: boolean;
}
```

**Key Functionality**:
- Visual progress indicator
- Draggable seek slider
- Current time and duration labels
- Keyboard seeking (arrow keys)
- Touch-friendly on mobile

**Implementation Structure**:
```typescript
export default function ProgressBar({ 
  showTime = true,
  height = 4,
  seekable = true 
}: ProgressBarProps) {
  const { playerState, seek, formattedCurrentTime, formattedDuration, progressPercentage } = usePlayer();
  const [isSeeking, setIsSeeking] = useState(false);
  const [seekPosition, setSeekPosition] = useState(0);
  
  const handleSeek = (value: number) => {
    seek(value);
  };
  
  const handleSeekStart = () => {
    setIsSeeking(true);
  };
  
  const handleSeekEnd = () => {
    setIsSeeking(false);
  };
  
  return (
    <div className="progress-bar-container">
      {showTime && (
        <span className="current-time">{formattedCurrentTime}</span>
      )}
      
      <div className="progress-bar" style={{ height: `${height}px` }}>
        <div 
          className="progress-fill"
          style={{ width: `${progressPercentage}%` }}
        />
        
        {seekable && (
          <input
            type="range"
            min="0"
            max={playerState.duration}
            value={isSeeking ? seekPosition : playerState.currentTime}
            onChange={(e) => setSeekPosition(Number(e.target.value))}
            onMouseDown={handleSeekStart}
            onMouseUp={handleSeekEnd}
            onTouchStart={handleSeekStart}
            onTouchEnd={handleSeekEnd}
            className="seek-slider"
            aria-label="Seek"
          />
        )}
      </div>
      
      {showTime && (
        <span className="duration">{formattedDuration}</span>
      )}
    </div>
  );
}
```

### 5.4 VolumeControl

**Location**: `components/player/VolumeControl.tsx`

**Purpose**: Volume adjustment and mute toggle

**Props**:
```typescript
interface VolumeControlProps {
  /** Show volume slider or just icon */
  showSlider?: boolean;
  
  /** Orientation */
  orientation?: 'horizontal' | 'vertical';
}
```

**Key Functionality**:
- Volume slider (0-100)
- Mute/unmute toggle
- Volume icon changes based on level
- Remembers volume after unmute
- Keyboard control (up/down arrows)

### 5.5 NowPlaying

**Location**: `components/player/NowPlaying.tsx`

**Purpose**: Display currently playing track information

**Props**:
```typescript
interface NowPlayingProps {
  /** Current track */
  track: AudioNFTMetadata;
  
  /** Show cover art */
  showCover?: boolean;
  
  /** Layout variant */
  variant?: 'compact' | 'expanded';
}
```

**Key Functionality**:
- Show cover art thumbnail
- Display track title and artist
- Marquee scrolling for long titles
- Click to expand details

---

## 6. Layout Components

### 6.1 Header

**Location**: `components/layout/Header.tsx`

**Purpose**: Top navigation bar

**Props**:
```typescript
interface HeaderProps {
  /** Header style variant */
  variant?: 'transparent' | 'solid';
  
  /** Sticky positioning */
  sticky?: boolean;
}
```

**Key Functionality**:
- Logo/branding
- Wallet connection button (when not connected)
- Wallet info display (when connected)
- Responsive navigation menu (mobile hamburger)

### 6.2 Footer

**Location**: `components/layout/Footer.tsx`

**Purpose**: Bottom footer with app information

**Props**:
```typescript
interface FooterProps {
  /** Show social links */
  showSocial?: boolean;
  
  /** Compact mode */
  compact?: boolean;
}
```

**Key Functionality**:
- Copyright information
- Links (About, Terms, Privacy)
- Social media links
- BSV ecosystem attribution

### 6.3 Sidebar

**Location**: `components/layout/Sidebar.tsx`

**Purpose**: Side navigation (future feature)

**Props**:
```typescript
interface SidebarProps {
  /** Whether sidebar is open */
  isOpen: boolean;
  
  /** Callback to close sidebar */
  onClose: () => void;
  
  /** Sidebar position */
  position?: 'left' | 'right';
}
```

**Key Functionality**:
- Navigation links
- Playlist management (future)
- User profile (future)
- Settings access

---

## 7. UI Components

### 7.1 Button

**Location**: `components/ui/Button.tsx`

**Purpose**: Reusable button component with variants

**Props**:
```typescript
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** Visual variant */
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  
  /** Size variant */
  size?: 'small' | 'medium' | 'large';
  
  /** Full width button */
  fullWidth?: boolean;
  
  /** Loading state */
  isLoading?: boolean;
  
  /** Icon before text */
  icon?: React.ReactNode;
  
  /** Icon after text */
  iconRight?: React.ReactNode;
}
```

**Key Functionality**:
- Multiple style variants
- Size options
- Loading spinner state
- Icon support
- Accessibility attributes

### 7.2 LoadingSpinner

**Location**: `components/ui/LoadingSpinner.tsx`

**Purpose**: Loading indicator

**Props**:
```typescript
interface LoadingSpinnerProps {
  /** Size of spinner */
  size?: 'small' | 'medium' | 'large';
  
  /** Color variant */
  variant?: 'primary' | 'secondary' | 'white';
  
  /** Optional loading text */
  text?: string;
}
```

### 7.3 ErrorMessage

**Location**: `components/ui/ErrorMessage.tsx`

**Purpose**: Display error messages consistently

**Props**:
```typescript
interface ErrorMessageProps {
  /** Error title */
  title?: string;
  
  /** Error message */
  message: string;
  
  /** Retry callback */
  onRetry?: () => void;
  
  /** Dismiss callback */
  onDismiss?: () => void;
  
  /** Error severity */
  severity?: 'error' | 'warning' | 'info';
}
```

### 7.4 EmptyState

**Location**: `components/ui/EmptyState.tsx`

**Purpose**: Display when no data is available

**Props**:
```typescript
interface EmptyStateProps {
  /** Title text */
  title: string;
  
  /** Description text */
  description?: string;
  
  /** Icon to display */
  icon?: React.ReactNode;
  
  /** Call to action */
  action?: {
    label: string;
    onClick: () => void;
  };
}
```

### 7.5 Toast

**Location**: `components/ui/Toast.tsx`

**Purpose**: Notification toast messages

**Props**:
```typescript
interface ToastProps {
  /** Toast message */
  message: string;
  
  /** Toast type */
  type?: 'success' | 'error' | 'warning' | 'info';
  
  /** Auto-dismiss duration (ms) */
  duration?: number;
  
  /** Callback when dismissed */
  onDismiss?: () => void;
  
  /** Action button */
  action?: {
    label: string;
    onClick: () => void;
  };
}
```

### 7.6 Modal

**Location**: `components/ui/Modal.tsx`

**Purpose**: Modal dialog component

**Props**:
```typescript
interface ModalProps {
  /** Whether modal is open */
  isOpen: boolean;
  
  /** Callback to close modal */
  onClose: () => void;
  
  /** Modal title */
  title?: string;
  
  /** Modal size */
  size?: 'small' | 'medium' | 'large' | 'full';
  
  /** Close on overlay click */
  closeOnOverlay?: boolean;
  
  /** Show close button */
  showCloseButton?: boolean;
  
  /** Modal content */
  children: React.ReactNode;
}
```

---

## 8. Provider Components

### 8.1 Combined Providers

**Location**: `app/providers/index.tsx`

**Purpose**: Wrap all context providers

**Implementation**:
```typescript
'use client';

import { YoursProvider } from 'yours-wallet-provider';
import { WalletProvider } from './WalletProvider';
import { NFTProvider } from './NFTProvider';
import { PlayerProvider } from './PlayerProvider';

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

### 8.2 WalletProvider

**Location**: `app/providers/WalletProvider.tsx`

**Purpose**: Manage wallet connection state

**Key Functionality**:
- Wrap YoursProvider
- Add custom wallet logic
- Session persistence
- Auto-disconnect after inactivity

### 8.3 NFTProvider

**Location**: `app/providers/NFTProvider.tsx`

**Purpose**: Manage NFT collection state

**Key Functionality**:
- Fetch NFTs when wallet connects
- Cache NFT data
- Provide filtering/searching
- Handle loading and error states

### 8.4 PlayerProvider

**Location**: `app/providers/PlayerProvider.tsx`

**Purpose**: Manage audio playback state

**Key Functionality**:
- Control HTML5 Audio element
- Manage queue and history
- Handle playback events
- Implement shuffle and repeat logic
- Persist player state (volume, etc.)

---

## 9. Implementation Checklist

### Phase 1: Foundation Components

- [ ] **UI Components** (Week 1)
  - [ ] Button
  - [ ] LoadingSpinner
  - [ ] ErrorMessage
  - [ ] EmptyState
  - [ ] Toast
  - [ ] Modal

### Phase 2: Layout & Navigation

- [ ] **Layout Components** (Week 1-2)
  - [ ] Header
  - [ ] Footer
  - [ ] Main layout structure

### Phase 3: Wallet Integration

- [ ] **Wallet Components** (Week 2)
  - [ ] WalletConnect
  - [ ] WalletInfo
  - [ ] WalletStatus
  - [ ] WalletProvider

### Phase 4: NFT Display

- [ ] **NFT Components** (Week 2-3)
  - [ ] NFTCard
  - [ ] NFTGrid
  - [ ] NFTDetails
  - [ ] NFTProvider

### Phase 5: Audio Player

- [ ] **Player Components** (Week 3-4)
  - [ ] MediaPlayer (container)
  - [ ] PlayerControls
  - [ ] ProgressBar
  - [ ] VolumeControl
  - [ ] NowPlaying
  - [ ] Queue (future)
  - [ ] PlayerProvider

### Phase 6: Polish & Enhancement

- [ ] **Responsive Design** (Week 4)
  - [ ] Mobile optimizations
  - [ ] Tablet layout
  - [ ] Touch interactions

- [ ] **Accessibility** (Week 4)
  - [ ] Keyboard navigation
  - [ ] Screen reader support
  - [ ] ARIA attributes
  - [ ] Focus management

- [ ] **Animations** (Week 4)
  - [ ] Transitions
  - [ ] Loading animations
  - [ ] Micro-interactions

---

## Appendix: Component Testing Strategy

### Unit Testing

Each component should have unit tests covering:
- Rendering with various props
- User interactions (clicks, keyboard events)
- State changes
- Error states
- Accessibility

**Example test structure**:
```typescript
import { render, screen, fireEvent } from '@testing-library/react';
import { Button } from './Button';

describe('Button', () => {
  it('renders with text', () => {
    render(<Button>Click me</Button>);
    expect(screen.getByText('Click me')).toBeInTheDocument();
  });
  
  it('calls onClick when clicked', () => {
    const handleClick = jest.fn();
    render(<Button onClick={handleClick}>Click me</Button>);
    fireEvent.click(screen.getByText('Click me'));
    expect(handleClick).toHaveBeenCalledTimes(1);
  });
  
  it('is disabled when isLoading is true', () => {
    render(<Button isLoading>Click me</Button>);
    expect(screen.getByRole('button')).toBeDisabled();
  });
});
```

### Integration Testing

Test component interactions:
- Wallet connection flow
- NFT loading and display
- Player controls and playback
- Context provider integration

### E2E Testing

Test complete user flows:
- Connect wallet → View NFTs → Play audio
- Search and filter NFTs
- Queue management
- Error recovery

---

## Revision History

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | 2025-10-01 | Architect | Initial component specifications |

---

**Document Status**: READY FOR IMPLEMENTATION  
**Related Documents**: ARCHITECTURE.md, DATA_MODELS.md  
**Next Step**: Begin implementation with UI components and providers