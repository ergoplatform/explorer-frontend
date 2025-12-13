# NFT Viewer Feature

## Overview

This implementation adds NFT viewing capability to the Ergo Explorer, allowing users to view NFT images and metadata directly within the explorer interface without relying on external viewers.

## Issue Reference

- **Issue #188**: Add NFT viewer to explorer
- **Description**: When viewing wallets/transactions, users can now click on NFT tokens to view their image metadata in a modal viewer.

## Implementation Details

### Files Created

1. **`src/components/modals/nft-viewer-modal/nft-viewer-modal.component.tsx`**
   - Main NFT viewer modal component
   - Displays NFT image, token information, and metadata
   - Handles image loading states and errors
   - Supports IPFS URL resolution (converts `ipfs://` to HTTP gateway URLs)

2. **`src/components/modals/nft-viewer-modal/nft-viewer-modal.scss`**
   - Styling for the NFT viewer modal
   - Responsive design for mobile and desktop
   - Image container with proper aspect ratio handling
   - Metadata display styling

3. **`src/utils/nftHelpers.ts`**
   - Utility functions for NFT detection and metadata fetching
   - `isNFTToken()`: Detects if a token is an NFT based on characteristics:
     - Amount = 1 (unique token)
     - Decimals = 0 (indivisible)
     - Type = 'EIP-004' or 'EIP-0004' (Ergo NFT standard)
   - `fetchNFTMetadata()`: Fetches NFT metadata from various sources
   - `getTokenImageUrl()`: Extracts image URL from metadata

### Files Modified

1. **`src/components/modals/address-issued-tokens-modal/address-issued-tokens-modal.component.tsx`**
   - Added NFT detection and click handling
   - Displays NFT badge (🖼️) next to NFT tokens
   - Opens NFT viewer modal when clicking on NFT tokens
   - Regular tokens still navigate to token detail page

2. **`src/components/modals/address-issued-tokens-modal/address-issued-tokens-modal.scss`**
   - Added styling for NFT tokens
   - Hover effects for clickable NFT tokens
   - NFT badge display

3. **`src/locales/en/translations.json`**
   - Added translation keys:
     - `common.loading`: "Loading..."
     - `components.nft-viewer.title`: "NFT Viewer"
     - `components.nft-viewer.metadata`: "Metadata"
     - `components.nft-viewer.image-load-error`: "Failed to load image"

## Features

### NFT Detection

The system automatically detects NFT tokens based on:
- **Amount**: NFTs typically have an amount of 1 (unique)
- **Decimals**: NFTs have 0 decimals (indivisible)
- **Type**: Tokens marked as 'EIP-004' or 'EIP-0004' (Ergo NFT standard)

### NFT Viewer Modal

When clicking on a detected NFT token, a modal displays:
- **NFT Image**: 
  - Supports standard image URLs
  - Converts IPFS URLs to HTTP gateway URLs
  - Shows loading state while image loads
  - Shows error message if image fails to load
- **Token Information**:
  - Token ID (with monospace font for readability)
  - Amount
  - Decimals
  - Type
- **Metadata**: Displays additional NFT metadata if available

### Image URL Resolution

The viewer supports multiple metadata formats:
- `metadata.image`
- `metadata.imageUrl`
- `metadata.url`

IPFS URLs are automatically converted:
- `ipfs://QmXXX...` → `https://ipfs.io/ipfs/QmXXX...`

### User Experience

1. **Visual Indicator**: NFT tokens show a 🖼️ badge in the token list
2. **Click to View**: Clicking an NFT token opens the viewer modal
3. **Hover Effect**: NFT tokens change color on hover to indicate they're clickable
4. **Regular Tokens**: Non-NFT tokens still navigate to the token detail page as before

## Usage

### For Users

1. Navigate to an address page or transaction
2. Click on the token count (e.g., "+5") to view tokens
3. Look for the 🖼️ badge next to NFT tokens
4. Click on an NFT token to view its image and metadata
5. The modal displays:
   - Full-size NFT image
   - Token details (ID, amount, decimals, type)
   - Additional metadata if available

### For Developers

#### Using the NFT Viewer Modal

```tsx
import { NFTViewerModalComponent } from './components/modals/nft-viewer-modal/nft-viewer-modal.component';
import { Asset } from './models/generated/asset';

// Example usage
<NFTViewerModalComponent
  isOpen={isOpen}
  token={selectedToken}
  metadata={nftMetadata}
  onClose={handleClose}
/>
```

#### Detecting NFT Tokens

```tsx
import { isNFTToken } from './utils/nftHelpers';

const token: Asset = {
  tokenId: 'abc123...',
  amount: 1,
  decimals: 0,
  name: 'My NFT'
};

if (isNFTToken(token)) {
  // This is an NFT
}
```

#### Fetching NFT Metadata

```tsx
import { fetchNFTMetadata } from './utils/nftHelpers';

const metadata = await fetchNFTMetadata(tokenId);
```

## Technical Considerations

### Metadata Sources

The `fetchNFTMetadata()` function attempts to fetch metadata from:
1. Ergo token metadata API endpoint
2. Token description field (may contain JSON metadata)
3. On-chain data sources

**Note**: The actual metadata endpoints may need adjustment based on the Ergo ecosystem's NFT metadata standards.

### IPFS Gateway

Currently uses `https://ipfs.io/ipfs/` as the default IPFS gateway. This can be configured to use alternative gateways if needed.

### Performance

- Metadata fetching is done on-demand (when clicking an NFT)
- Images are lazy-loaded
- Loading states prevent UI blocking
- 5-second timeout for metadata fetching to prevent hanging

### Error Handling

- Graceful fallback if metadata fetch fails
- Image loading error display
- Network timeout handling

## Future Enhancements

Potential improvements for future iterations:

1. **Configurable IPFS Gateway**: Allow users to choose their preferred IPFS gateway
2. **Metadata Caching**: Cache fetched metadata to reduce API calls
3. **Thumbnail Preview**: Show small NFT thumbnails in the token list
4. **Video NFTs**: Support for video NFTs (MP4, WebM)
5. **3D NFTs**: Support for 3D model viewing (GLB, GLTF)
6. **Audio NFTs**: Support for audio NFTs (MP3, WAV)
7. **Metadata Editor**: Allow token owners to update metadata
8. **Collection View**: Group NFTs by collection
9. **Rarity Traits**: Display NFT rarity information
10. **Share Feature**: Share NFT view links

## Testing

To test this feature:

1. Find an address or transaction with NFT tokens (amount=1, decimals=0)
2. Click on the token count to open the token modal
3. Look for NFT tokens with the 🖼️ badge
4. Click on an NFT token to open the viewer
5. Verify:
   - Image loads correctly
   - Token information displays
   - Metadata displays (if available)
   - Modal closes properly
   - Regular tokens still navigate to token page

## Browser Compatibility

- Modern browsers (Chrome, Firefox, Safari, Edge)
- Mobile responsive design
- Supports touch interactions

## Dependencies

No new external dependencies were added. The implementation uses existing dependencies:
- React
- react-modal
- react-intl
- axios (for metadata fetching)

## License

Follows the same license as the ergoplatform/explorer-frontend repository.
