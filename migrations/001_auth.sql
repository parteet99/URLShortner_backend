BEGIN;
CREATE TABLE users (
    id BIGSERIAL PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL
);
CREATE TABLE sessions (
    token_hash TEXT PRIMARY KEY,
    user_id BIGINT REFERENCES users ON DELETE CASCADE,
    guest_used INTEGER NOT NULL DEFAULT 0 CHECK (guest_used BETWEEN 0 AND 2),
    expires_at TIMESTAMPTZ NOT NULL
);
ALTER TABLE urls ADD COLUMN user_id BIGINT REFERENCES users ON DELETE CASCADE,
    ADD COLUMN guest_key TEXT;
CREATE INDEX urls_owner ON urls(user_id, created_at DESC);
CREATE INDEX urls_guest ON urls(guest_key) WHERE guest_key IS NOT NULL;
COMMIT;
