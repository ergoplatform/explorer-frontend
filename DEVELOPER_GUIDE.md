# NFT Viewer - Developer Quick Reference

## Quick Integration Guide

### Using NFT Detection

```typescript
import { isNFTToken } from './utils/nftHelpers';
import { Asset } from './models/generated/asset';

const token: Asset = {
  tokenId: 'abc123...',
  amount: 1,
  decimals: 0,
  name: 'My NFT',
  type: 'EIP-004'
};

if (isNFTToken(token)) {
  // This is an NFT - handle accordingly
}
```

### Fetching NFT Metadata

```typescript
import { fetchNFTMetadata, getTokenImageUrl } from './utils/nftHelpers';

// Fetch metadata
const metadata = await fetchNFTMetadata(tokenId);

// Extract image URL
const imageUrl = getTokenImageUrl(metadata);
```

### Using NFT Viewer Modal

```typescript
import { NFTViewerModalComponent } from './components/modals/nft-viewer-modal/nft-viewer-modal.component';
import { Asset } from './models/generated/asset';

function MyComponent() {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedToken, setSelectedToken] = useState<Asset | null>(null);
  const [metadata, setMetadata] = useState(null);

  const handleOpenNFTViewer = async (token: Asset) => {
    const nftMetadata = await fetchNFTMetadata(token.tokenId);
    setSelectedToken(token);
    setMetadata(nftMetadata);
    setIsOpen(true);
  };

  return (
    <>
      {/* Your component UI */}
      
      <NFTViewerModalComponent
        isOpen={isOpen}
        token={selectedToken}
        metadata={metadata}
        onClose={() => setIsOpen(false)}
      />
    </>
  );
}
```

## Component API Reference

### NFTViewerModalComponent

**Props:**
- `isOpen: boolean` - Controls modal visibility
- `token: Asset | null` - Token to display
- `metadata: any` - NFT metadata object
- `onClose: () => void` - Callback when modal closes

**Example:**
```tsx
<NFTViewerModalComponent
  isOpen={true}
  token={myToken}
  metadata={myMetadata}
  onClose={handleClose}
/>
```

## Utility Functions

### isNFTToken(token: Asset): boolean

Checks if a token has NFT characteristics.

**Returns:** `true` if token is likely an NFT

**Criteria:**
- Amount = 1
- Decimals = 0
- OR Type = 'EIP-004' or 'EIP-0004'

### fetchNFTMetadata(tokenId: string): Promise<any>

Fetches NFT metadata for a token.

**Returns:** Metadata object or `null` if not found

**Attempts:**
1. Fetch from token metadata API
2. Parse token description field
3. Return null if no metadata found

### getTokenImageUrl(metadata: any): string | null

Extracts image URL from metadata.

**Returns:** Image URL or `null` if not found

**Checks:**
- `metadata.image`
- `metadata.imageUrl`
- `metadata.url`

## CSS Classes

### NFT Viewer Modal
```scss
.bi-nft-viewer-modal
.bi-nft-viewer-modal__header
.bi-nft-viewer-modal__title
.bi-nft-viewer-modal__image-container
.bi-nft-viewer-modal__image
.bi-nft-viewer-modal__image--hidden
.bi-nft-viewer-modal__image-loader
.bi-nft-viewer-modal__image-error
.bi-nft-viewer-modal__details
.bi-nft-viewer-modal__token-info
.bi-nft-viewer-modal__metadata
```

### Token Modal
```scss
.bi-address-issued-tokens-modal__row--nft
.bi-address-issued-tokens-modal__nft-badge
```

### Token Page
```scss
.bi-token-nft-preview
.bi-token-nft-preview__image
.bi-token-nft-preview__image--hidden
.bi-token-nft-preview__loader
.bi-token-nft-preview__error
```

## Translation Keys

Add to your locale files:

```json
{
  "common": {
    "loading": "Loading..."
  },
  "components": {
    "nft-viewer": {
      "title": "NFT Viewer",
      "metadata": "Metadata",
      "image-load-error": "Failed to load image"
    }
  }
}
```

## IPFS URL Resolution

The system automatically converts IPFS URLs:

```typescript
// Input
ipfs://QmXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX

// Output
https://ipfs.io/ipfs/QmXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX
```

To change the gateway, update `resolveIPFSUrl()` functions.

## Extending Functionality

### Adding New Metadata Sources

Edit `fetchNFTMetadata()` in `src/utils/nftHelpers.ts`:

```typescript
export async function fetchNFTMetadata(tokenId: string): Promise<any> {
  try {
    // Add your custom source here
    const response = await axios.get(`YOUR_API_URL/${tokenId}`);
    if (response.data) {
      return parseMetadata(response.data);
    }
    
    // Existing sources...
  } catch (error) {
    console.error('Error fetching NFT metadata:', error);
    return null;
  }
}
```

### Supporting Video NFTs

Update `NFTViewerModalComponent`:

```typescript
renderMedia() {
  const { metadata } = this.props;
  const imageUrl = this.getImageUrl();
  const videoUrl = this.getVideoUrl(); // Add this method
  
  if (videoUrl) {
    return (
      <video controls className="bi-nft-viewer-modal__video">
        <source src={videoUrl} type="video/mp4" />
      </video>
    );
  }
  
  if (imageUrl) {
    return <img src={imageUrl} ... />;
  }
  
  return null;
}
```

### Custom NFT Badge

Update the badge in token modal:

```tsx
{isNFT && (
  <span className="bi-address-issued-tokens-modal__nft-badge">
    {/* Change this emoji or use an icon component */}
    🖼️
  </span>
)}
```

## Testing Helpers

### Mock NFT Token

```typescript
const mockNFTToken: Asset = {
  tokenId: 'abc123xyz',
  amount: 1,
  decimals: 0,
  name: 'Test NFT',
  type: 'EIP-004'
};
```

### Mock Metadata

```typescript
const mockMetadata = {
  name: 'Test NFT',
  description: 'A test NFT for development',
  image: 'ipfs://QmTest123...',
  attributes: [
    { trait_type: 'Color', value: 'Blue' },
    { trait_type: 'Rarity', value: 'Common' }
  ]
};
```

## Common Issues & Solutions

### Issue: Image not loading
**Solution:** Check if IPFS gateway is accessible, try alternative gateway

### Issue: Metadata fetch fails
**Solution:** Check network tab in DevTools, verify API endpoint

### Issue: Modal doesn't open
**Solution:** Check console for React errors, verify state management

### Issue: NFT not detected
**Solution:** Log token properties, verify detection criteria

## Performance Tips

1. **Lazy Load Metadata**: Only fetch when needed
2. **Cache Results**: Store fetched metadata in state/redux
3. **Optimize Images**: Use thumbnail for list view
4. **Debounce Requests**: Prevent rapid API calls
5. **Use Suspense**: For async metadata loading

## Security Considerations

1. **Validate URLs**: Check for malicious URLs before loading
2. **Sanitize Metadata**: Clean user-provided metadata
3. **CSP Headers**: Ensure Content Security Policy allows IPFS
4. **Rate Limiting**: Implement rate limiting for API calls

## Browser Compatibility

- ✅ Chrome 90+
- ✅ Firefox 88+
- ✅ Safari 14+
- ✅ Edge 90+
- ✅ Mobile browsers (iOS Safari, Chrome Mobile)

## Accessibility

The implementation includes:
- Semantic HTML
- Alt text for images
- Keyboard navigation
- Screen reader support
- Focus management

## Need Help?

1. Check detailed docs: `NFT_VIEWER_IMPLEMENTATION.md`
2. Review implementation summary: `IMPLEMENTATION_SUMMARY.md`
3. Check inline code comments
4. Open GitHub issue with reproduction steps
