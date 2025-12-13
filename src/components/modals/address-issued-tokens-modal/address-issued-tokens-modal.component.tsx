import React from 'react';
import ReactModal from 'react-modal';
import format from 'format-number';
import { Link } from 'react-router-dom';

import { Asset } from '../../../models/generated/asset';

import { CrossIcon } from '../../common/icons/common.icons';
import { NFTViewerModalComponent } from '../nft-viewer-modal/nft-viewer-modal.component';
import { isNFTToken, fetchNFTMetadata } from '../../../utils/nftHelpers';

import './address-issued-tokens-modal.scss';

interface AddressIssuedTokensModalProps {
  isOpen: boolean;
  issuedTokens: Array<Asset> | undefined;
  onClose: () => void;
  title?: string;
}

interface AddressIssuedTokensModalState {
  isNFTViewerOpen: boolean;
  selectedToken: Asset | null;
  nftMetadata: any;
}

export class AddressIssuedTokensModalComponent extends React.Component<
  AddressIssuedTokensModalProps,
  AddressIssuedTokensModalState
> {
  constructor(props: AddressIssuedTokensModalProps) {
    super(props);
    this.state = {
      isNFTViewerOpen: false,
      selectedToken: null,
      nftMetadata: null,
    };
  }
  handleTokenClick = async (token: Asset, e: React.MouseEvent) => {
    // Check if the token is an NFT
    if (isNFTToken(token)) {
      e.preventDefault();
      
      // Fetch metadata for the NFT
      const metadata = await fetchNFTMetadata(token.tokenId);
      
      this.setState({
        isNFTViewerOpen: true,
        selectedToken: token,
        nftMetadata: metadata,
      });
    }
    // If not an NFT, let the Link handle navigation
  };

  handleCloseNFTViewer = () => {
    this.setState({
      isNFTViewerOpen: false,
      selectedToken: null,
      nftMetadata: null,
    });
  };

  render(): JSX.Element {
    const { title } = this.props;
    const { isNFTViewerOpen, selectedToken, nftMetadata } = this.state;

    return (
      <>
        <ReactModal
          className="bi-address-issued-tokens-modal bi-modal bi-modal--scale"
          overlayClassName="bi-modal-overlay"
          isOpen={this.props.isOpen}
          onRequestClose={this.props.onClose}
        >
          <button className="bi-modal__btn-close" onClick={this.props.onClose}>
            <CrossIcon className="bi-modal__btn-close-icon" />
          </button>

          <div className="bi-address-issued-tokens-modal__table-header">
            {title || 'Address tokens'}
          </div>
          <div className="bi-address-issued-tokens-modal__container">
            <div className="bi-address-issued-tokens-modal__table-body bi-table">
              {this.props.issuedTokens &&
                this.props.issuedTokens.map((token: Asset, i: number) => {
                  const isNFT = isNFTToken(token);
                  return (
                    <div
                      key={`${token.tokenId}-${i}`}
                      className={`bi-address-issued-tokens-modal__row bi-table__row ${
                        isNFT ? 'bi-address-issued-tokens-modal__row--nft' : ''
                      }`}
                    >
                      <Link
                        to={`/token/${token.tokenId}`}
                        className="bi-address-issued-tokens-modal__cell bi-table__cell bi-address-issued-tokens-modal__cell--token-id"
                        onClick={(e) => this.handleTokenClick(token, e)}
                      >
                        {isNFT && (
                          <span className="bi-address-issued-tokens-modal__nft-badge">
                            🖼️
                          </span>
                        )}
                        {token.name || token.tokenId}
                      </Link>

                      <div className="bi-address-issued-tokens-modal__cell bi-table__cell bi-address-issued-tokens-modal__cell--amount">
                        {format({ integerSeparator: ' ' })(
                          token.decimals > 0
                            ? token.amount / Math.pow(10, token.decimals)
                            : token.amount
                        )}
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>
        </ReactModal>

        <NFTViewerModalComponent
          isOpen={isNFTViewerOpen}
          token={selectedToken}
          metadata={nftMetadata}
          onClose={this.handleCloseNFTViewer}
        />
      </>
    );
  }
}
