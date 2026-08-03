const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, 'brewfile.sqlite');
const db = new sqlite3.Database(dbPath);

function initDb() {
  return new Promise((resolve, reject) => {
    db.serialize(() => {
      // Users table
      db.run(`
        CREATE TABLE IF NOT EXISTS users (
          id TEXT PRIMARY KEY,
          email TEXT UNIQUE,
          password_hash TEXT,
          stripe_customer_id TEXT,
          stripe_subscription_id TEXT,
          plan_type TEXT DEFAULT 'free', -- 'free', 'solo', 'brewery'
          subscription_status TEXT DEFAULT 'trial', -- 'trial', 'active', 'canceled'
          trial_end_date TEXT,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
      `);

      // Breweries table
      db.run(`
        CREATE TABLE IF NOT EXISTS breweries (
          id TEXT PRIMARY KEY,
          user_id TEXT,
          legal_name TEXT,
          dba TEXT,
          ttb_number TEXT,
          ein TEXT,
          physical_address TEXT,
          mailing_address TEXT,
          contact_name TEXT,
          contact_phone TEXT,
          reporting_frequency TEXT DEFAULT 'monthly', -- 'monthly', 'quarterly'
          annual_production_estimate INTEGER DEFAULT 0,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
        )
      `);

      // Batches table
      db.run(`
        CREATE TABLE IF NOT EXISTS batches (
          id TEXT PRIMARY KEY,
          brewery_id TEXT,
          beer_name TEXT,
          production_date TEXT, -- YYYY-MM-DD
          barrels_produced REAL DEFAULT 0.0,
          barrels_in_tanks REAL DEFAULT 0.0,
          barrels_lost REAL DEFAULT 0.0,
          barrels_packaged REAL DEFAULT 0.0, -- Auto-calculated but stored for query
          barrels_taxable REAL DEFAULT 0.0,
          malt_used_lbs REAL DEFAULT 0.0,
          hops_used_lbs REAL DEFAULT 0.0,
          other_ingredients_lbs REAL DEFAULT 0.0,
          notes TEXT,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY(brewery_id) REFERENCES breweries(id) ON DELETE CASCADE
        )
      `);

      // Reports table
      db.run(`
        CREATE TABLE IF NOT EXISTS reports (
          id TEXT PRIMARY KEY,
          brewery_id TEXT,
          reporting_period_start TEXT,
          reporting_period_end TEXT,
          form_type TEXT, -- '5130.9', '5130.26'
          pdf_path TEXT,
          validation_status TEXT, -- 'draft', 'validated', 'generated'
          validation_errors TEXT, -- JSON string of error/warning objects
          generated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY(brewery_id) REFERENCES breweries(id) ON DELETE CASCADE
        )
      `, (err) => {
        if (err) {
          reject(err);
        } else {
          // Pre-populate mock users if empty for easy development/testing
          db.get("SELECT COUNT(*) as count FROM users", (err, row) => {
            if (!err && row.count === 0) {
              const userId = 'user-mock-123';
              const breweryId = 'brewery-mock-456';

              db.run(`
                INSERT INTO users (id, email, password_hash, stripe_customer_id, plan_type, subscription_status, trial_end_date)
                VALUES (?, ?, ?, ?, ?, ?, ?)
              `, [userId, 'brewer@test.com', 'hashedpassword', 'cus_mock123', 'free', 'trial', new Date(Date.now() + 14*24*60*60*1000).toISOString()]);

              db.run(`
                INSERT INTO breweries (id, user_id, legal_name, dba, ttb_number, ein, physical_address, mailing_address, contact_name, contact_phone, reporting_frequency, annual_production_estimate)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
              `, [
                breweryId, userId, 'Golden Valley Brewing Inc', 'GV Beer Co', 'CA-12345', '12-3456789',
                '123 Brewery Lane, Santa Rosa, CA 95401', '123 Brewery Lane, Santa Rosa, CA 95401',
                'John Brewer', '555-0192', 'quarterly', 1500
              ]);
            }
          });
          resolve();
        }
      });
    });
  });
}

// Helpers for async query execution
function run(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function(err) {
      if (err) reject(err);
      else resolve({ id: this.lastID, changes: this.changes });
    });
  });
}

function get(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
}

function all(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
}

module.exports = {
  db,
  initDb,
  run,
  get,
  all
};
