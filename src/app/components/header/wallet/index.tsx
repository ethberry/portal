"use client";

import { FC } from "react";

import { NetworkType, WalletButton, WalletProvider } from "@ethberry/provider-wallet";
import { ethPlugin, metamask } from "@ethberry/provider-wallet-eth";
import { walletConnect } from "@ethberry/provider-wallet-eth/wallet-connect";

const projectId = process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID ?? "00000000000000000000000000000000";

// Portal has no wallet login: the wallets only connect (no loginUrl), and their buttons name the wallet instead of the
// package's "Sign in with …".
const plugins = [
  ethPlugin({
    wallets: [
      metamask({ name: "components.header.wallet.metamask", loginUrl: undefined }),
      walletConnect({ projectId }, { name: "components.header.wallet.walletConnect", loginUrl: undefined }),
    ],
  }),
];

// A static network, so the provider does not load GET /network.
const networks = {
  1: {
    chainName: "Ethereum",
    chainId: 1,
    networkType: NetworkType.ETHEREUM,
    rpcUrls: ["https://ethereum-rpc.publicnode.com"],
    blockExplorerUrls: ["https://etherscan.io"],
    nativeCurrency: { name: "Ether", symbol: "ETH", decimals: 18 },
  },
};

export const Wallet: FC = () => {
  return (
    <WalletProvider plugins={plugins} networks={networks} chainId={1}>
      <WalletButton />
    </WalletProvider>
  );
};
