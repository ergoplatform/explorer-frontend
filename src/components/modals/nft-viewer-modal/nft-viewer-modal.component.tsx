import React from 'react';
import { FormattedMessage } from 'react-intl';
import ReactModal from 'react-modal';
import format from 'format-number';

import { Asset } from '../../../models/generated/asset';

import { CrossIcon } from '../../common/icons/common.icons';

import './nft-viewer-modal.scss';

interface NFTViewerModalProps {
  isOpen: boolean;
  token: Asset | null;
  metadata: any;
  onClose: () => void;
}

interface NFTViewerModalState {
  imageLoading: boolean;
  imageError: boolean;
}

export class NFTViewerModalComponent extends React.Component<
  NFTViewerModalProps,
  NFTViewerModalState
> {
  constructor(props: NFTViewerModalProps) {
    super(props);
    this.state = {
      imageLoading: true,
      imageError: false,
    };
  }

  componentDidUpdate(prevProps: NFTViewerModalProps) {
    if (prevProps.token?.tokenId !== this.props.token?.tokenId) {
      this.setState({
        imageLoading: true,
        imageError: false,
      });
    }
  }

  handleImageLoad = () => {
    this.setState({ imageLoading: false, imageError: false });
  };

  handleImageError = () => {
    this.setState({ imageLoading: false, imageError: true });
  };

  getImageUrl = (): string | null => {
    const { metadata } = this.props;
    
    if (!metadata) {
      return null;
    }

    // Try different metadata formats
    // Standard NFT metadata format
    if (metadata.image) {
      return this.resolveIPFSUrl(metadata.image);
    }

    // Alternative formats
    if (metadata.url) {
      return this.resolveIPFSUrl(metadata.url);
    }

    if (metadata.imageUrl) {
      return this.resolveIPFSUrl(metadata.imageUrl);
    }

    return null;
  };

  resolveIPFSUrl = (url: string): string => {
    if (!url) {
      return '';
    }

    // Convert IPFS URLs to HTTP gateway URLs
    if (url.startsWith('ipfs://')) {
      return url.replace('ipfs://', 'https://ipfs.io/ipfs/');
    }

    return url;
  };

  renderMetadataField = (key: string, value: any): JSX.Element | null => {
    // Skip rendering image fields as they're displayed separately
    if (['image', 'url', 'imageUrl'].includes(key)) {
      return null;
    }

    // Skip rendering complex objects
    if (typeof value === 'object' && value !== null) {
      return null;
    }

    return (
      <div key={key} className="bi-nft-viewer-modal__metadata-item">
        <div className="bi-nft-viewer-modal__metadata-label">
          {key.charAt(0).toUpperCase() + key.slice(1)}:
        </div>
        <div className="bi-nft-viewer-modal__metadata-value">
          {String(value)}
        </div>
      </div>
    );
  };

  render(): JSX.Element {
    const { token, metadata } = this.props;
    const { imageLoading, imageError } = this.state;
    const imageUrl = this.getImageUrl();

    if (!token) {
      return <></>;
    }

    const formattedAmount =
      token.decimals > 0
        ? token.amount / Math.pow(10, token.decimals)
        : token.amount;

    return (
      <ReactModal
        className="bi-nft-viewer-modal bi-modal bi-modal--scale"
        overlayClassName="bi-modal-overlay"
        isOpen={this.props.isOpen}
        onRequestClose={this.props.onClose}
      >
        <button className="bi-modal__btn-close" onClick={this.props.onClose}>
          <CrossIcon className="bi-modal__btn-close-icon" />
        </button>

        <div className="bi-nft-viewer-modal__header">
          <h2 className="bi-nft-viewer-modal__title">
            {token.name || 'NFT Token'}
          </h2>
        </div>

        <div className="bi-nft-viewer-modal__container">
          {imageUrl && (
            <div className="bi-nft-viewer-modal__image-container">
              {imageLoading && !imageError && (
                <div className="bi-nft-viewer-modal__image-loader">
                  <FormattedMessage id="common.loading" />
                </div>
              )}
              
              {imageError && (
                <div className="bi-nft-viewer-modal__image-error">
                  <FormattedMessage id="components.nft-viewer.image-load-error" />
                </div>
              )}

              <img
                src={imageUrl}
                alt={token.name || 'NFT'}
                className={`bi-nft-viewer-modal__image ${
                  imageLoading || imageError ? 'bi-nft-viewer-modal__image--hidden' : ''
                }`}
                onLoad={this.handleImageLoad}
                onError={this.handleImageError}
              />
            </div>
          )}

          <div className="bi-nft-viewer-modal__details">
            <div className="bi-nft-viewer-modal__token-info">
              <div className="bi-nft-viewer-modal__info-item">
                <div className="bi-nft-viewer-modal__info-label">
                  <FormattedMessage id="common.token.id" />:
                </div>
                <div className="bi-nft-viewer-modal__info-value bi-nft-viewer-modal__info-value--token-id">
                  {token.tokenId}
                </div>
              </div>

              <div className="bi-nft-viewer-modal__info-item">
                <div className="bi-nft-viewer-modal__info-label">
                  <FormattedMessage id="common.token.amount" />:
                </div>
                <div className="bi-nft-viewer-modal__info-value">
                  {format({ integerSeparator: ' ' })(formattedAmount)}
                </div>
              </div>

              {token.decimals !== undefined && (
                <div className="bi-nft-viewer-modal__info-item">
                  <div className="bi-nft-viewer-modal__info-label">
                    <FormattedMessage id="common.token.decimals" />:
                  </div>
                  <div className="bi-nft-viewer-modal__info-value">
                    {token.decimals}
                  </div>
                </div>
              )}

              {token.type && (
                <div className="bi-nft-viewer-modal__info-item">
                  <div className="bi-nft-viewer-modal__info-label">
                    <FormattedMessage id="common.token.type" />:
                  </div>
                  <div className="bi-nft-viewer-modal__info-value">
                    {token.type}
                  </div>
                </div>
              )}
            </div>

            {metadata && Object.keys(metadata).length > 0 && (
              <div className="bi-nft-viewer-modal__metadata">
                <h3 className="bi-nft-viewer-modal__metadata-title">
                  <FormattedMessage id="components.nft-viewer.metadata" />
                </h3>
                <div className="bi-nft-viewer-modal__metadata-list">
                  {Object.entries(metadata).map(([key, value]) =>
                    this.renderMetadataField(key, value)
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </ReactModal>
    );
  }
}
