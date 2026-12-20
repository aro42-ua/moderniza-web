CREATE TABLE IF NOT EXISTS eventos (
  id INTEGER PRIMARY KEY,
  ts TEXT NOT NULL DEFAULT (datetime('now')),
  tipo TEXT NOT NULL,      -- visita | wa
  origen TEXT,             -- ?o= (ig, tiktok, correo, historia...) o vacío
  referer TEXT,            -- solo el dominio de origen
  pais TEXT,
  movil INTEGER,
  bot INTEGER,
  ruta TEXT
);
CREATE INDEX IF NOT EXISTS eventos_ts ON eventos (ts);
