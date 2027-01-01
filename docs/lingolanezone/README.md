# LingoLaneZone

Non-production operations city for The Lingo Legacy. Route: `/lingolanezone/`.

Production stays gated. G02 stays locked. Checkout, payments, deposits, withdrawals, lending, cash-out, gift cards, redeemable rewards, wagering, and on-chain transfers stay unauthorized.

## Boot

```bash
node scripts/lingolanezone-boot.mjs
```

The preview listens on `http://127.0.0.1:4177/lingolanezone/`. Sample data and local simulations are on. Production mutation flags stay off.

## Districts

- Welcome Center: onboarding, interests, routing helper, district map.
- Lighthouse: read-only gate reflection and engine health.
- LaneWatch, LaneVault, LanePass: monitoring, restricted records, access control.
- Billboards: SAMPLE ads with an Ad label.
- Sculptures: world template landmarks.
- Tunnels, Storage, News, Bridge.
- LINGO Mall: SAMPLE retail and food courts. Checkout off. New district; the repo had no prior LINGO Mall or food court.
- Transit: stations, checkpoints, fleet, logistics math.
- Residential, Community, Commercial: SAMPLE spaces, groups, and workstations. Payroll and employee records are excluded.
- Universal Legacy Wallet: virtual Lingo Coins simulation. Not a bank.

Bridge is not Bridged Gap. Bridged Gap remains a related community concept with no public route.

RAZOR DRIPLET is the planned security driplet in `docs/lingocloud/driplets/registry.json`. DriftShield is a new transit shield name. It is related to LINGOshield and DRIPSHIELD and does not replace them. LINGOtrace correlates evidence and does not authorize.

## Wallet qualification

A server-side ledger, an approved payment provider, and independent security, accounting, legal, and tax review are required before any real-money capability. The schema in `docs/lingolanezone/wallet-ledger-schema.sql` is not applied. The payment adapter is disabled and holds no keys.

## Rollback

Revert the LingoLaneZone commit, or remove the `/lingolanezone/` surface registration. No production route, DNS, or gate was changed.
