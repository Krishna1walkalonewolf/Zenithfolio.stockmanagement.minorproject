import sqlite3
import os
import uuid

DB_PATH = os.path.join(os.path.dirname(__file__), "zenithfolio.db")

def get_db_connection():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    with get_db_connection() as conn:
        # Authentication Schema
        conn.execute('''
            CREATE TABLE IF NOT EXISTS users (
                id TEXT PRIMARY KEY,
                username TEXT UNIQUE NOT NULL,
                password_hash TEXT NOT NULL,
                email TEXT,
                mobile TEXT,
                gender TEXT,
                age INTEGER,
                document_id TEXT,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP
            )
        ''')

        # Formal Wealthfolio Schema Migrations (Accounts, Assets, Activities)
        conn.execute('''
            CREATE TABLE IF NOT EXISTS accounts (
                id TEXT PRIMARY KEY,
                user_id TEXT NOT NULL,
                name TEXT NOT NULL,
                account_type TEXT NOT NULL DEFAULT 'SECURITIES',
                currency TEXT NOT NULL DEFAULT 'INR',
                is_active BOOLEAN NOT NULL DEFAULT 1,
                FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
            )
        ''')
        
        conn.execute('''
            CREATE TABLE IF NOT EXISTS assets (
                id TEXT PRIMARY KEY,
                symbol TEXT NOT NULL,
                name TEXT,
                asset_class TEXT,
                currency TEXT NOT NULL DEFAULT 'INR',
                data_source TEXT NOT NULL,
                UNIQUE(data_source, symbol)
            )
        ''')
        
        conn.execute('''
            CREATE TABLE IF NOT EXISTS activities (
                id TEXT PRIMARY KEY,
                account_id TEXT NOT NULL,
                asset_symbol TEXT, -- Nullable for pure cash DEPOSIT/WITHDRAW operations
                activity_type TEXT NOT NULL, -- BUY, SELL, DEPOSIT, WITHDRAW
                activity_date DATETIME NOT NULL,
                quantity NUMERIC NOT NULL,
                unit_price NUMERIC NOT NULL,
                fee NUMERIC NOT NULL DEFAULT 0,
                FOREIGN KEY(account_id) REFERENCES accounts(id) ON DELETE CASCADE
            )
        ''')
        
        conn.commit()
