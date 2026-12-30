-- ============================================================================
-- BookNest Database Migration V3: Safe Seed & Sync (Idempotent)
-- Syncs distinct book categories into `categories` without altering books.
-- Backfills reservation rows for any existing loans with status = 'reserved'.
-- ============================================================================

USE booknest;

-- Populate categories table from existing books
INSERT IGNORE INTO categories (name, description)
SELECT DISTINCT TRIM(category), CONCAT('Books in the ', TRIM(category), ' collection.')
FROM books
WHERE category IS NOT NULL AND TRIM(category) <> '';

-- Backfill reservations table for any existing loans marked 'reserved'
INSERT INTO reservations (book_id, user_id, status, reserved_date)
SELECT l.book_id, l.user_id, 'WAITING', COALESCE(l.loan_date, CURDATE())
FROM loans l
WHERE l.status = 'reserved'
  AND NOT EXISTS (
    SELECT 1 FROM reservations r
    WHERE r.book_id = l.book_id
      AND r.user_id = l.user_id
      AND r.status IN ('WAITING', 'READY')
  );
