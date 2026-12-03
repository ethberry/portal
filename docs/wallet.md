# Wallet button

The header has a "Connect wallet" button. It only connects a wallet and shows its address: portal has no wallet login
and sends no transactions. Why this stack: [ADR 0003](adr/0003-provider-wallet.md).

## Where

- `src/app/components/header/wallet/index.tsx`: `WalletProvider` and `WalletButton` of `@ethberry/provider-wallet`,
  with the EVM plugin `ethPlugin` of `@ethberry/provider-wallet-eth` (wagmi 3, viem 2).
- `src/app/components/header/index.tsx` loads it with `next/dynamic` and `ssr: false`, so the wallet code loads after
  the page is shown and never on the server.
- The provider needs `ApiProvider`, react-query, notistack and react-intl from `src/app/components/Providers.tsx`.

## Wallets and network

- MetaMask (`metamask()`, the injected connector) and WalletConnect (`walletConnect({ projectId })`, project id from
  `NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID`).
- Neither has a `loginUrl`, so choosing one only connects. With a `loginUrl` the package would also call
  `GET /auth/nonce` and post a signed message, which portal's API does not serve.
- One network, Ethereum mainnet, passed as `networks` with `chainId={1}`. Without `networks` the provider would load
  `GET /network`.

## What the user sees

- Not connected: the button reads `components.header.wallet.connect`. A click opens the connect dialog
  (`components.header.wallet.connect` as its title), one full-width button per wallet available in this browser,
  named by `components.header.wallet.metamask` / `.walletConnect`.
- WalletConnect opens its own QR modal on top of the dialog. The QR code shows only on origins on the WalletConnect
  project's allowlist.
- Connected: the button shows the shortened address, with the full address in a tooltip. A wallet on another network
  gets a badge dot and the tooltip `components.header.wallet.notValid`.
- A click on a connected button opens `components.header.wallet.menu` with `form.buttons.disconnect`.
- A connection the user declines shows `snackbar.rejectedByUser`. Other wallet errors show
  `snackbar.blockchainErrorReason` (with `{reason}`) or `snackbar.blockchainError`.
