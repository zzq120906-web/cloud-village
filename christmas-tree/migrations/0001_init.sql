CREATE TABLE IF NOT EXISTS trees (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  owner TEXT NOT NULL,
  owner_key TEXT NOT NULL,
  decorations_json TEXT NOT NULL DEFAULT '[]',
  updated_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS cards (
  id TEXT PRIMARY KEY,
  tree_id TEXT NOT NULL,
  author TEXT NOT NULL,
  text TEXT NOT NULL DEFAULT '',
  color TEXT NOT NULL,
  drawing TEXT NOT NULL DEFAULT '',
  x REAL NOT NULL,
  y REAL NOT NULL,
  created_at INTEGER NOT NULL,
  FOREIGN KEY(tree_id) REFERENCES trees(id)
);
CREATE INDEX IF NOT EXISTS cards_tree_created ON cards(tree_id, created_at);
CREATE TABLE IF NOT EXISTS card_rate_limits (
  bucket_key TEXT NOT NULL,
  bucket_start INTEGER NOT NULL,
  hits INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (bucket_key,bucket_start)
);
