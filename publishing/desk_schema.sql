-- Site 43 build-time SQLite schema.
-- One table per release-bundle file, plus a release table from manifest.json.
-- Built only from a public release bundle. Never shipped to GitHub Pages.

PRAGMA foreign_keys = ON;

CREATE TABLE release (
  schema_version   TEXT NOT NULL,
  model_version    TEXT NOT NULL,
  asof             TEXT,
  built_at         TEXT,
  seed             INTEGER,
  n_sims           INTEGER,
  workbook_sha256  TEXT,
  engine_sha256    TEXT,
  forecast_fp      TEXT,
  git_commit       TEXT,
  manifest_json    TEXT NOT NULL
);

CREATE TABLE bundle_files (
  path        TEXT PRIMARY KEY,
  bytes       INTEGER NOT NULL,
  sha256      TEXT NOT NULL,
  rows        INTEGER,
  source_ids  TEXT
);

CREATE TABLE topline (
  metric     TEXT PRIMARY KEY,
  value      TEXT,
  low        TEXT,
  high       TEXT,
  source_id  TEXT
);

CREATE TABLE states (
  race_id      TEXT PRIMARY KEY,
  code         TEXT NOT NULL,
  name         TEXT,
  ev           INTEGER,
  region       TEXT,
  margin       REAL,
  sd           REAL,
  p_rep        REAL,
  p_dem        REAL,
  rating       TEXT,
  lean         REAL,
  margin_2020  REAL,
  margin_2024  REAL,
  tip_share    REAL,
  source_id    TEXT
);

CREATE TABLE races (
  race_id             TEXT PRIMARY KEY,
  office              TEXT NOT NULL,
  state               TEXT,
  district            TEXT,
  year                INTEGER,
  margin              REAL,
  sd                  REAL,
  p_rep               REAL,
  p_dem               REAL,
  rating              TEXT,
  held_by             TEXT,
  incumbent_running   INTEGER,
  open_seat           INTEGER,
  source_id           TEXT
);

CREATE TABLE candidates (
  race_id    TEXT,
  name       TEXT,
  party      TEXT,
  status     TEXT,
  source_id  TEXT
);

CREATE TABLE history (
  seq               INTEGER PRIMARY KEY,
  date              TEXT,
  version           TEXT,
  label             TEXT,
  env               REAL,
  p_rep_pres        REAL,
  med_ev_rep        REAL,
  tipping           TEXT,
  p_dem_senate      REAL,
  exp_dem_senate    REAL,
  p_rep_house       REAL,
  exp_rep_house     REAL,
  p_rep_trifecta    REAL,
  p_dem_trifecta    REAL,
  states_json       TEXT,
  fp                TEXT
);

CREATE TABLE polls (
  poll_id         TEXT,
  race_id         TEXT,
  end             TEXT,
  pollster        TEXT,
  pollster_canon  TEXT,
  population      TEXT,
  sponsor         TEXT,
  n               INTEGER,
  dem             REAL,
  rep             REAL,
  url             TEXT,
  source_id       TEXT
);

CREATE TABLE pollsters (
  name          TEXT,
  grade         TEXT,
  polls_rated   TEXT,
  weight        TEXT,
  rank          TEXT,
  house_effect  TEXT,
  source_id     TEXT
);

CREATE TABLE market_links (
  race_id  TEXT,
  venue    TEXT,
  url      TEXT NOT NULL CHECK (
             url LIKE 'https://kalshi.com/%'
          OR url LIKE 'https://polymarket.com/%'
          OR url LIKE 'https://predictit.org/%'
          OR url LIKE 'https://www.predictit.org/%')
);

CREATE TABLE sources (
  source_id         TEXT PRIMARY KEY,
  name              TEXT,
  url               TEXT,
  license           TEXT,
  public_ok         INTEGER NOT NULL CHECK (public_ok IN (0, 1)),
  attribution_text  TEXT
);

CREATE TABLE changelog (
  version  TEXT,
  date     TEXT,
  kind     TEXT,
  text     TEXT
);

CREATE TABLE receipts_builds (
  version           TEXT PRIMARY KEY,
  date              TEXT,
  workbook_sha256   TEXT,
  engine_sha256     TEXT,
  forecast_fp       TEXT,
  engine_pD_pres    REAL,
  engine_pD_sen     REAL,
  engine_pR_house   REAL
);

CREATE TABLE attribution (
  payload_json  TEXT NOT NULL
);

CREATE TABLE distributions (
  office  TEXT,
  unit    TEXT,
  payload_json TEXT
);

CREATE TABLE blobs (
  path    TEXT PRIMARY KEY,
  sha256  TEXT NOT NULL,
  bytes   INTEGER NOT NULL
);

-- Historical 2026 Kalshi Senate Brier, kept by Garrett (Dec 23, 2026).
-- No live prices, blend weights, or closing prices.
CREATE TABLE historical_scorecards (
  scorecard_id  TEXT PRIMARY KEY,
  brier_market  REAL NOT NULL CHECK (brier_market BETWEEN 0 AND 1),
  brier_model   REAL,
  n             INTEGER NOT NULL CHECK (n >= 1),
  scope         TEXT,
  note          TEXT
);

-- Public gas export: EIA rows only. AAA rows cannot be marked public.
CREATE TABLE gas_series (
  month            TEXT PRIMARY KEY,
  price            REAL,
  source_provider  TEXT NOT NULL CHECK (source_provider IN ('EIA', 'AAA', 'unknown')),
  public_export    INTEGER NOT NULL DEFAULT 0 CHECK (public_export IN (0, 1)),
  CHECK (NOT (public_export = 1 AND source_provider <> 'EIA'))
);
