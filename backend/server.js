const express = require('express');
const cors = require('cors');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// SQLite database file (no MySQL installation needed!)
const dbPath = path.join(__dirname, 'students.db');
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Database error:', err.message);
  } else {
    console.log('Connected to SQLite database (students.db)!');
  }
});

// Create table & seed sample students if empty
db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS students (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      full_name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      course TEXT NOT NULL,
      year TEXT NOT NULL,
      cgpa REAL NOT NULL,
      status TEXT DEFAULT 'Active',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  db.get('SELECT COUNT(*) AS count FROM students', (err, row) => {
    if (!err && row && row.count === 0) {
      const stmt = db.prepare(`
        INSERT INTO students (full_name, email, course, year, cgpa, status)
        VALUES (?, ?, ?, ?, ?, ?)
      `);
      const sampleStudents = [
        ['Aarav Kulkarni', 'aarav.k@example.edu', 'B.Sc. Computer Science', 'TY', 9.2, 'Active'],
        ['Ananya Deshmukh', 'ananya.d@example.edu', 'B.Tech AI & DS', 'SY', 8.9, 'Active'],
        ['Rohan Joshi', 'rohan.j@example.edu', 'BCA Full Stack', 'FY', 8.4, 'Active'],
        ['Meera Patil', 'meera.p@example.edu', 'B.Sc. IT', 'TY', 9.5, 'Graduated']
      ];
      sampleStudents.forEach((s) => stmt.run(s));
      stmt.finalize();
    }
  });
});

// Health check
app.get('/', (req, res) => {
  res.json({ message: 'Student Management API is running smoothly!' });
});

// GET all students (with optional search & course filter)
app.get('/api/students', (req, res) => {
  const { search = '', course = 'All' } = req.query;
  let query = 'SELECT * FROM students WHERE 1=1';
  const params = [];

  if (search.trim()) {
    query += ' AND (LOWER(full_name) LIKE ? OR LOWER(email) LIKE ? OR LOWER(course) LIKE ?)';
    const term = `%${search.trim().toLowerCase()}%`;
    params.push(term, term, term);
  }

  if (course && course !== 'All') {
    query += ' AND course = ?';
    params.push(course);
  }

  query += ' ORDER BY id DESC';

  db.all(query, params, (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// POST create student
app.post('/api/students', (req, res) => {
  const { full_name, email, course, year, cgpa, status = 'Active' } = req.body;

  if (!full_name || !email || !course || !year || cgpa === undefined) {
    return res.status(400).json({ error: 'All fields are required!' });
  }

  const sql = `
    INSERT INTO students (full_name, email, course, year, cgpa, status)
    VALUES (?, ?, ?, ?, ?, ?)
  `;

  db.run(sql, [full_name.trim(), email.trim(), course, year, Number(cgpa), status], function (err) {
    if (err) {
      if (err.message.includes('UNIQUE')) {
        return res.status(409).json({ error: 'This email is already registered!' });
      }
      return res.status(500).json({ error: err.message });
    }

    db.get('SELECT * FROM students WHERE id = ?', [this.lastID], (err2, row) => {
      if (err2) return res.status(500).json({ error: err2.message });
      res.status(201).json(row);
    });
  });
});

// PUT update student
app.put('/api/students/:id', (req, res) => {
  const { id } = req.params;
  const { full_name, email, course, year, cgpa, status } = req.body;

  const sql = `
    UPDATE students
    SET full_name = ?, email = ?, course = ?, year = ?, cgpa = ?, status = ?
    WHERE id = ?
  `;

  db.run(sql, [full_name.trim(), email.trim(), course, year, Number(cgpa), status, id], function (err) {
    if (err) {
      if (err.message.includes('UNIQUE')) {
        return res.status(409).json({ error: 'Another student already uses this email!' });
      }
      return res.status(500).json({ error: err.message });
    }
    if (this.changes === 0) {
      return res.status(404).json({ error: 'Student not found!' });
    }

    db.get('SELECT * FROM students WHERE id = ?', [id], (err2, row) => {
      if (err2) return res.status(500).json({ error: err2.message });
      res.json(row);
    });
  });
});

// DELETE student
app.delete('/api/students/:id', (req, res) => {
  const { id } = req.params;
  db.run('DELETE FROM students WHERE id = ?', [id], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    if (this.changes === 0) {
      return res.status(404).json({ error: 'Student not found!' });
    }
    res.json({ message: 'Student deleted successfully', id: Number(id) });
  });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});