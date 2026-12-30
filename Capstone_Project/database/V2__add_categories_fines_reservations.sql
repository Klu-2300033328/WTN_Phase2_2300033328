-- ============================================================================
-- BookNest Database Migration V2: Microservices Tables & Safe Column Checks
-- Adds: categories, fines, reservations (all non-destructive).
-- Note: MySQL 8.0+ compatible.
-- ============================================================================

USE booknest;

-- 1. Categories table (owned by book-service)
CREATE TABLE IF NOT EXISTS categories (
  id BIGINT NOT NULL AUTO_INCREMENT,
  name VARCHAR(80) NOT NULL,
  description VARCHAR(300) DEFAULT '',
  PRIMARY KEY (id),
  UNIQUE KEY uk_categories_name (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Fines table (owned by fine-service)
CREATE TABLE IF NOT EXISTS fines (
  id BIGINT NOT NULL AUTO_INCREMENT,
  loan_id BIGINT NOT NULL,
  user_id BIGINT NOT NULL,
  book_id BIGINT NOT NULL,
  due_date DATE DEFAULT NULL,
  returned_date DATE DEFAULT NULL,
  days_overdue INT NOT NULL DEFAULT 0,
  rate_per_day INT NOT NULL DEFAULT 5,
  amount INT NOT NULL DEFAULT 0,
  status VARCHAR(20) NOT NULL DEFAULT 'UNPAID', -- UNPAID, PAID, WAIVED
  paid_date DATE DEFAULT NULL,
  waived_reason VARCHAR(300) DEFAULT NULL,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uk_fines_loan (loan_id),
  KEY idx_fines_user (user_id),
  KEY idx_fines_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Reservations table (owned by reservation-service)
CREATE TABLE IF NOT EXISTS reservations (
  id BIGINT NOT NULL AUTO_INCREMENT,
  book_id BIGINT NOT NULL,
  user_id BIGINT NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'WAITING', -- WAITING, READY, FULFILLED, CANCELLED, REJECTED
  reserved_date DATE NOT NULL,
  notified_date DATE DEFAULT NULL,
  resolved_date DATE DEFAULT NULL,
  notes VARCHAR(300) DEFAULT NULL,
  PRIMARY KEY (id),
  KEY idx_reservations_book_status (book_id, status),
  KEY idx_reservations_user_status (user_id, status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. Ensure default settings row exists without overwriting existing rules
INSERT IGNORE INTO settings (id, loan_days, fine_per_day)
VALUES (1, 14, 5);
