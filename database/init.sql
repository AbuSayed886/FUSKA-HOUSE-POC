-- =====================================================
-- Fuska House - QSR POS & Token Management System
-- SQL Server Database Initialization Script
-- =====================================================

-- Create Database
IF NOT EXISTS (SELECT name FROM sys.databases WHERE name = N'fuska_house_db')
BEGIN
    CREATE DATABASE fuska_house_db;
END
GO

USE fuska_house_db;
GO

-- =====================================================
-- TABLE: roles
-- =====================================================
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'roles')
BEGIN
    CREATE TABLE roles (
        id BIGINT IDENTITY(1,1) PRIMARY KEY,
        role_name NVARCHAR(50) NOT NULL UNIQUE
    );
END
GO

-- =====================================================
-- TABLE: users
-- =====================================================
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'users')
BEGIN
    CREATE TABLE users (
        id BIGINT IDENTITY(1,1) PRIMARY KEY,
        username NVARCHAR(100) NOT NULL UNIQUE,
        password_hash NVARCHAR(255) NOT NULL,
        full_name NVARCHAR(150) NOT NULL,
        role_id BIGINT NOT NULL,
        is_active BIT NOT NULL DEFAULT 1,
        created_at DATETIME2 NOT NULL DEFAULT GETDATE(),
        CONSTRAINT fk_users_role FOREIGN KEY (role_id) REFERENCES roles(id)
    );
END
GO

-- =====================================================
-- TABLE: categories
-- =====================================================
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'categories')
BEGIN
    CREATE TABLE categories (
        id BIGINT IDENTITY(1,1) PRIMARY KEY,
        category_name NVARCHAR(100) NOT NULL UNIQUE,
        is_active BIT NOT NULL DEFAULT 1
    );
END
GO

-- =====================================================
-- TABLE: items
-- =====================================================
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'items')
BEGIN
    CREATE TABLE items (
        id BIGINT IDENTITY(1,1) PRIMARY KEY,
        item_name NVARCHAR(150) NOT NULL,
        category_id BIGINT NOT NULL,
        price DECIMAL(10,2) NOT NULL,
        is_available BIT NOT NULL DEFAULT 1,
        created_at DATETIME2 NOT NULL DEFAULT GETDATE(),
        CONSTRAINT fk_items_category FOREIGN KEY (category_id) REFERENCES categories(id)
    );
END
GO

-- =====================================================
-- TABLE: orders
-- =====================================================
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'orders')
BEGIN
    CREATE TABLE orders (
        id BIGINT IDENTITY(1,1) PRIMARY KEY,
        token_number NVARCHAR(10) NOT NULL,
        cashier_id BIGINT NOT NULL,
        total_amount DECIMAL(10,2) NOT NULL DEFAULT 0,
        order_status NVARCHAR(20) NOT NULL DEFAULT 'PENDING',
        order_date DATETIME2 NOT NULL DEFAULT GETDATE(),
        created_at DATETIME2 NOT NULL DEFAULT GETDATE(),
        CONSTRAINT fk_orders_cashier FOREIGN KEY (cashier_id) REFERENCES users(id)
    );
END
GO

-- =====================================================
-- TABLE: order_items
-- =====================================================
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'order_items')
BEGIN
    CREATE TABLE order_items (
        id BIGINT IDENTITY(1,1) PRIMARY KEY,
        order_id BIGINT NOT NULL,
        item_id BIGINT NOT NULL,
        quantity INT NOT NULL DEFAULT 1,
        unit_price DECIMAL(10,2) NOT NULL,
        subtotal DECIMAL(10,2) NOT NULL,
        CONSTRAINT fk_order_items_order FOREIGN KEY (order_id) REFERENCES orders(id),
        CONSTRAINT fk_order_items_item FOREIGN KEY (item_id) REFERENCES items(id)
    );
END
GO

-- =====================================================
-- TABLE: tokens
-- =====================================================
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'tokens')
BEGIN
    CREATE TABLE tokens (
        id BIGINT IDENTITY(1,1) PRIMARY KEY,
        token_number NVARCHAR(10) NOT NULL,
        order_id BIGINT NOT NULL UNIQUE,
        status NVARCHAR(20) NOT NULL DEFAULT 'PENDING',
        created_at DATETIME2 NOT NULL DEFAULT GETDATE(),
        updated_at DATETIME2 NOT NULL DEFAULT GETDATE(),
        CONSTRAINT fk_tokens_order FOREIGN KEY (order_id) REFERENCES orders(id)
    );
END
GO

-- =====================================================
-- TABLE: payments
-- =====================================================
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'payments')
BEGIN
    CREATE TABLE payments (
        id BIGINT IDENTITY(1,1) PRIMARY KEY,
        order_id BIGINT NOT NULL UNIQUE,
        amount DECIMAL(10,2) NOT NULL,
        payment_method NVARCHAR(20) NOT NULL,
        payment_status NVARCHAR(20) NOT NULL DEFAULT 'PAID',
        paid_at DATETIME2 NOT NULL DEFAULT GETDATE(),
        CONSTRAINT fk_payments_order FOREIGN KEY (order_id) REFERENCES orders(id)
    );
END
GO

-- =====================================================
-- INDEXES
-- =====================================================
CREATE INDEX IX_orders_token_number ON orders(token_number);
CREATE INDEX IX_orders_order_date ON orders(order_date);
CREATE INDEX IX_orders_status ON orders(order_status);
CREATE INDEX IX_tokens_status ON tokens(status);
CREATE INDEX IX_tokens_created_at ON tokens(created_at);
CREATE INDEX IX_items_category ON items(category_id);
CREATE INDEX IX_payments_method ON payments(payment_method);
GO

-- =====================================================
-- SEED DATA
-- =====================================================

-- Roles
INSERT INTO roles (role_name) VALUES ('ADMIN');
INSERT INTO roles (role_name) VALUES ('CASHIER');
INSERT INTO roles (role_name) VALUES ('KITCHEN');
GO

-- Users (passwords are BCrypt hashed)
-- admin123 = $2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy
-- cashier123 = $2a$10$8KzaNdKIMyOkASCBOkE1iezYKNJFdAn9NfTDJMTlVp8EBbSFnnXJG
-- kitchen123 = $2a$10$rDkPvvAFV8kqwvKJzwlRJ.XKPZR2FP9msalFbMaAVoGUdS6Xa1Sxm
INSERT INTO users (username, password_hash, full_name, role_id) VALUES ('admin', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'System Admin', 1);
INSERT INTO users (username, password_hash, full_name, role_id) VALUES ('cashier1', '$2a$10$8KzaNdKIMyOkASCBOkE1iezYKNJFdAn9NfTDJMTlVp8EBbSFnnXJG', 'Cashier One', 2);
INSERT INTO users (username, password_hash, full_name, role_id) VALUES ('kitchen1', '$2a$10$rDkPvvAFV8kqwvKJzwlRJ.XKPZR2FP9msalFbMaAVoGUdS6Xa1Sxm', 'Kitchen Staff', 3);
GO

-- Categories
INSERT INTO categories (category_name) VALUES ('Fuska');
INSERT INTO categories (category_name) VALUES ('Chotpoti');
INSERT INTO categories (category_name) VALUES ('Drinks');
INSERT INTO categories (category_name) VALUES ('Extras');
GO

-- Items
INSERT INTO items (item_name, category_id, price) VALUES ('Fuska', 1, 30.00);
INSERT INTO items (item_name, category_id, price) VALUES ('Doi Fuska', 1, 40.00);
INSERT INTO items (item_name, category_id, price) VALUES ('Special Fuska', 1, 50.00);
INSERT INTO items (item_name, category_id, price) VALUES ('Chotpoti', 2, 35.00);
INSERT INTO items (item_name, category_id, price) VALUES ('Special Chotpoti', 2, 45.00);
INSERT INTO items (item_name, category_id, price) VALUES ('Borhani', 3, 25.00);
INSERT INTO items (item_name, category_id, price) VALUES ('Lemon Soda', 3, 20.00);
INSERT INTO items (item_name, category_id, price) VALUES ('Water', 3, 15.00);
INSERT INTO items (item_name, category_id, price) VALUES ('Extra Doi', 4, 10.00);
INSERT INTO items (item_name, category_id, price) VALUES ('Extra Muri', 4, 5.00);
GO

PRINT 'Fuska House database initialized successfully!';
GO
