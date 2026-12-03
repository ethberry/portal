# 0003. The wallet UI is @ethberry/provider-wallet

Status: accepted
Date: 2026-12-03

## Context

The header's connect button was RainbowKit 2, which is no longer developed and pins wagmi 2 ([0001](0001-wallet-stack-majors.md)).
The organisation's apps connect wallets through `@ethberry/provider-wallet`, on wagmi 3 and viem 2, with MUI
components that take the app's theme. The owner reviewed its dialog on portal and chose it (2026-12-03, #185).

## Decision

The header uses `WalletProvider` and `WalletButton` of `@ethberry/provider-wallet` with the EVM plugin
`@ethberry/provider-wallet-eth` (`src/app/components/header/wallet`):

- two wallets, MetaMask (injected) and WalletConnect;
- one static network, Ethereum mainnet, passed as `networks`, because portal has no `GET /network`;
- no `loginUrl` on the wallets: portal has no wallet login, so a wallet only connects;
- the buttons name the wallet with portal's own messages (`components.header.wallet.*`), not the package's
  default "Sign in with …".

## Alternatives

- **Keep RainbowKit.** It is not maintained, holds wagmi on 2 and has its own look apart from the site's MUI theme.
- **Another third-party modal (Reown AppKit, ConnectKit).** Another look and another stack to follow; the
  organisation already maintains provider-wallet.

## Consequences

- wagmi follows its 3.x releases. viem stays on 2 while provider-wallet's peer range is `^2`.
- The wallet dialog's look comes from the package. A layout fix belongs in the package, not in portal.
- `wagmi/connectors` still bundles the Base Account connector, so the webpack `IgnorePlugin` for `@x402/*` in
  `next.config.ts` stays.
- WalletConnect opens its own QR modal on top of the dialog, in WalletConnect's own style.
- Adding a wallet login later means a `loginUrl` and `GET /auth/nonce` on portal's API.
