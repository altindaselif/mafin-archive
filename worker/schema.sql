-- Ülke başına ziyaret sayısı. Kişiyle ilgili hiçbir şey saklanmıyor.
CREATE TABLE IF NOT EXISTS visits (
  country TEXT PRIMARY KEY,
  count INTEGER NOT NULL
);
