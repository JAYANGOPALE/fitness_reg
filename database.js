const sqlite3 = require('sqlite3').verbose();
const path = require('path');

// Initialize database
const dbPath = path.resolve(__dirname, 'fitness_chat.db');
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Error opening database:', err.message);
  } else {
    console.log('Connected to the SQLite database.');
    initTables();
  }
});

function initTables() {
  db.serialize(() => {
    // Users table - stores coins and usage info
    db.run(`CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      coins INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      days_used INTEGER DEFAULT 0
    )`);

    // Chats table - stores conversation history
    db.run(`CREATE TABLE IF NOT EXISTS chats (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id TEXT,
      role TEXT,
      content TEXT,
      timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(user_id) REFERENCES users(id)
    )`);
  });
}

// User Operations
const getUser = (userId) => {
  return new Promise((resolve, reject) => {
    db.get("SELECT * FROM users WHERE id = ?", [userId], (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
};

const createUser = (userId) => {
  return new Promise((resolve, reject) => {
    db.run("INSERT OR IGNORE INTO users (id) VALUES (?)", [userId], function(err) {
      if (err) reject(err);
      else resolve(this.lastID);
    });
  });
};

const addCoins = (userId, amount) => {
  return new Promise((resolve, reject) => {
    db.run("UPDATE users SET coins = coins + ? WHERE id = ?", [amount, userId], function(err) {
      if (err) reject(err);
      else resolve(this.changes);
    });
  });
};

const getCoins = (userId) => {
  return new Promise((resolve, reject) => {
    db.get("SELECT coins FROM users WHERE id = ?", [userId], (err, row) => {
      if (err) reject(err);
      else resolve(row ? row.coins : 0);
    });
  });
};

// Chat Operations
const addMessage = (userId, role, content) => {
  return new Promise((resolve, reject) => {
    db.run("INSERT INTO chats (user_id, role, content) VALUES (?, ?, ?)", [userId, role, content], function(err) {
      if (err) reject(err);
      else resolve(this.lastID);
    });
  });
};

const getHistory = (userId, limit = 50) => {
  return new Promise((resolve, reject) => {
    db.all(
      "SELECT role, content FROM chats WHERE user_id = ? ORDER BY timestamp DESC LIMIT ?", 
      [userId, limit], 
      (err, rows) => {
        if (err) reject(err);
        else resolve(rows.reverse()); // Return in chronological order
      }
    );
  });
};

const getLastConversations = (userId, limit = 10) => {
   // This is a bit tricky to group by conversation, but for now we'll just return the latest user messages
   // A better approach would be to have a 'conversation_id' or session. 
   // For the requirement "Show last 5-10 conversations", we can treat the last 5-10 interactions.
   return new Promise((resolve, reject) => {
    db.all(
      "SELECT * FROM chats WHERE user_id = ? ORDER BY timestamp DESC LIMIT ?", 
      [userId, limit * 2], // Approx limit assuming 1 user msg + 1 ai response
      (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      }
    );
  });
};

module.exports = {
  db,
  getUser,
  createUser,
  addCoins,
  getCoins,
  addMessage,
  getHistory,
  getLastConversations
};
