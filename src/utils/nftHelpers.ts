import axios from 'axios';
import { Asset } from '../models/generated/asset';

/**
 * Checks if a token has NFT characteristics
 */
export function isNFTToken(token: Asset): boolean {
  if (!token) {
    return false;
  }

  // NFTs typically have:
  // 1. Amount of 1 (unique token)
  // 2. 0 decimals (indivisible)
  // 3. Type might indicate NFT
  const hasNFTAmount = token.amount === 1;
  const hasNFTDecimals = token.decimals === 0;
  const hasNFTType = token.type === 'EIP-004' || token.type === 'EIP-0004';

  // A token is likely an NFT if it has the right amount and decimals
  // or if it explicitly has an NFT type
  return (hasNFTAmount && hasNFTDecimals) || hasNFTType;
}

/**
 * Fetches NFT metadata for a token
 */
export async function fetchNFTMetadata(tokenId: string): Promise<any> {
  try {
    // Try to fetch metadata from common Ergo NFT metadata sources
    // This is a placeholder - you may need to adjust based on actual Ergo NFT standards
    
    // Option 1: Try to fetch from token registry or metadata server
    // (Adjust URL based on actual Ergo NFT metadata endpoint)
    try {
      const response = await axios.get(
        `https://api.ergoplatform.com/api/v1/tokens/${tokenId}/metadata`,
        { timeout: 5000 }
      );
      
      if (response.data) {
        return parseMetadata(response.data);
      }
    } catch (e) {
      // Continue to next attempt
    }

    // Option 2: Check if metadata is stored on-chain in token description
    // The description field might contain JSON metadata
    try {
      const response = await axios.get(
        `https://api.ergoplatform.com/api/v1/tokens/${tokenId}`,
        { timeout: 5000 }
      );
      
      if (response.data && response.data.description) {
        try {
          const parsedMetadata = JSON.parse(response.data.description);
          return parseMetadata(parsedMetadata);
        } catch (e) {
          // Description is not JSON, return as-is
          return { description: response.data.description };
        }
      }
    } catch (e) {
      // Continue
    }

    return null;
  } catch (error) {
    console.error('Error fetching NFT metadata:', error);
    return null;
  }
}

/**
 * Parses and normalizes metadata from various formats
 */
function parseMetadata(metadata: any): any {
  if (!metadata) {
    return null;
  }

  // If metadata is a string, try to parse it as JSON
  if (typeof metadata === 'string') {
    try {
      metadata = JSON.parse(metadata);
    } catch (e) {
      return { description: metadata };
    }
  }

  // Normalize metadata structure
  const normalized: any = {};

  // Standard fields
  if (metadata.name) normalized.name = metadata.name;
  if (metadata.description) normalized.description = metadata.description;
  if (metadata.image) normalized.image = metadata.image;
  if (metadata.imageUrl) normalized.image = metadata.imageUrl;
  if (metadata.url) normalized.url = metadata.url;
  
  // Additional properties
  if (metadata.properties) {
    Object.entries(metadata.properties).forEach(([key, value]) => {
      normalized[key] = value;
    });
  }

  // Traits/attributes (common in NFT standards)
  if (metadata.traits) normalized.traits = metadata.traits;
  if (metadata.attributes) normalized.attributes = metadata.attributes;

  // Copy any other fields
  Object.entries(metadata).forEach(([key, value]) => {
    if (!normalized[key] && !['properties', 'traits', 'attributes'].includes(key)) {
      normalized[key] = value;
    }
  });

  return normalized;
}

/**
 * Extracts image URL from token metadata if available
 */
export function getTokenImageUrl(metadata: any): string | null {
  if (!metadata) {
    return null;
  }

  if (metadata.image) return metadata.image;
  if (metadata.imageUrl) return metadata.imageUrl;
  if (metadata.url) return metadata.url;

  return null;
}
