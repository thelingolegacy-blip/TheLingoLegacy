-- Universal Legacy Wallet preview schema.
-- DISABLED for production. Do not apply to any live database.
-- Virtual Lingo Coins only. No payment-provider tables are activated.
-- A server-side ledger, approved payment provider, and legal/tax review
-- are required before any real-money capability.

-- ledger_accounts: owner, type, unit, status
-- ledger_transactions: immutable id, unique idempotency key, action, reverses
-- ledger_postings: signed integer amounts; each transaction sums to zero

CREATE TABLE IF NOT EXISTS ledger_accounts (
  id TEXT PRIMARY KEY,
  owner TEXT NOT NULL,
  type TEXT NOT NULL,
  unit TEXT NOT NULL CHECK (unit = 'LINGO_COIN_VIRTUAL'),
  status TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS ledger_transactions (
  id TEXT PRIMARY KEY,
  idempotency_key TEXT NOT NULL UNIQUE,
  action TEXT NOT NULL,
  unit TEXT NOT NULL CHECK (unit = 'LINGO_COIN_VIRTUAL'),
  reverses TEXT,
  recorded_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS ledger_postings (
  transaction_id TEXT NOT NULL,
  account_id TEXT NOT NULL,
  amount INTEGER NOT NULL CHECK (amount <> 0),
  unit TEXT NOT NULL CHECK (unit = 'LINGO_COIN_VIRTUAL')
);

-- Production application of this schema is not authorized.
