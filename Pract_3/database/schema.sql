-- Run from an administrative PostgreSQL connection if the database does not exist:
-- CREATE DATABASE travel_mate;
-- Then connect to travel_mate (\c travel_mate) and run:

CREATE TABLE IF NOT EXISTS destinations (
    id SERIAL PRIMARY KEY,
    name VARCHAR(150) NOT NULL
        CHECK (char_length(trim(name)) >= 3),
    category VARCHAR(30) NOT NULL
        CHECK (category IN ('beach', 'mountain', 'culture')),
    description TEXT NOT NULL
        CHECK (char_length(trim(description)) >= 5),
    price INTEGER NOT NULL
        CHECK (price BETWEEN 500 AND 500000),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_destinations_name ON destinations (name);
CREATE INDEX IF NOT EXISTS idx_destinations_category ON destinations (category);
CREATE INDEX IF NOT EXISTS idx_destinations_price ON destinations (price);
