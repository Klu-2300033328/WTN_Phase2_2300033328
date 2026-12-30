-- ============================================================================
-- BookNest Database Migration V1: Baseline Existing Schema (Non-Destructive)
-- Preserves all existing tables and records in MySQL database `booknest`.
-- Never drops or truncates any existing table.
-- ============================================================================

CREATE DATABASE IF NOT EXISTS booknest
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE booknest;

CREATE TABLE IF NOT EXISTS users (
  id BIGINT NOT NULL AUTO_INCREMENT,
  active BIT(1) NOT NULL DEFAULT b'1',
  department VARCHAR(255) DEFAULT '',
  email VARCHAR(255) NOT NULL,
  name VARCHAR(255) DEFAULT NULL,
  password_hash VARCHAR(255) DEFAULT NULL,
  role VARCHAR(255) DEFAULT NULL,
  student_id VARCHAR(255) DEFAULT '',
  PRIMARY KEY (id),
  UNIQUE KEY uk_users_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS books (
  id BIGINT NOT NULL AUTO_INCREMENT,
  author VARCHAR(255) DEFAULT NULL,
  badge VARCHAR(255) DEFAULT NULL,
  category VARCHAR(255) DEFAULT NULL,
  copies INT NOT NULL DEFAULT 0,
  cover VARCHAR(255) DEFAULT NULL,
  description VARCHAR(4000) DEFAULT NULL,
  gallery VARCHAR(4000) DEFAULT NULL,
  isbn VARCHAR(255) DEFAULT NULL,
  language VARCHAR(255) DEFAULT NULL,
  mrp INT DEFAULT NULL,
  price INT NOT NULL DEFAULT 0,
  rating DOUBLE DEFAULT NULL,
  reviews VARCHAR(255) DEFAULT NULL,
  seller VARCHAR(255) DEFAULT NULL,
  short_reviews VARCHAR(255) DEFAULT NULL,
  subtitle VARCHAR(255) DEFAULT NULL,
  tags VARCHAR(255) DEFAULT NULL,
  theme VARCHAR(255) DEFAULT NULL,
  title VARCHAR(255) DEFAULT NULL,
  publication_year INT DEFAULT NULL,
  PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS loans (
  id BIGINT NOT NULL AUTO_INCREMENT,
  book_id BIGINT DEFAULT NULL,
  loan_date DATE DEFAULT NULL,
  due DATE DEFAULT NULL,
  returned DATE DEFAULT NULL,
  status VARCHAR(255) DEFAULT NULL,
  user_id BIGINT DEFAULT NULL,
  fine_paid BIT(1) DEFAULT b'0',
  fine_paid_date DATE DEFAULT NULL,
  PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS settings (
  id BIGINT NOT NULL,
  fine_per_day INT NOT NULL DEFAULT 5,
  loan_days INT NOT NULL DEFAULT 14,
  PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS cart (
  id BIGINT NOT NULL AUTO_INCREMENT,
  book_id BIGINT DEFAULT NULL,
  qty INT NOT NULL DEFAULT 1,
  user_id BIGINT DEFAULT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uk_cart_user_book (user_id, book_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS wishlist (
  id BIGINT NOT NULL AUTO_INCREMENT,
  book_id BIGINT DEFAULT NULL,
  user_id BIGINT DEFAULT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uk_wishlist_user_book (user_id, book_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
