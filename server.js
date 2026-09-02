const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const multer = require('multer');
const path = require('path');
const https = require('https');
const cors = require('cors');
const bodyParser = require('body-parser');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static('public'));
app.use('/uploads', express.static('uploads'));

// Database initialization
const db = new sqlite3.Database('./portfolio.db', (err) => {
	if (err) {
		console.error('Database connection error:', err);
	} else {
		console.log('Connected to SQLite database');
		initializeDatabase();
	}
});

function initializeDatabase() {
	db.run(`
		CREATE TABLE IF NOT EXISTS users (
			id INTEGER PRIMARY KEY AUTOINCREMENT,
			username TEXT UNIQUE NOT NULL,
			password TEXT NOT NULL,
			email TEXT UNIQUE NOT NULL,
			createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
		)
	`);

	db.run(`
		CREATE TABLE IF NOT EXISTS projects (
			id INTEGER PRIMARY KEY AUTOINCREMENT,
			userId INTEGER NOT NULL,
			title TEXT NOT NULL,
			description TEXT,
			descriptionEn TEXT,
			category TEXT NOT NULL,
			imageUrl TEXT,
			audioUrl TEXT,
			createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
			FOREIGN KEY(userId) REFERENCES users(id)
		)
	`, () => {
		db.run('ALTER TABLE projects ADD COLUMN descriptionEn TEXT', () => {
			backfillProjectTranslations();
		});
	});
}

function httpsGetJson(url) {
	return new Promise((resolve, reject) => {
		https.get(url, { headers: { 'User-Agent': 'Mozilla/5.0' } }, (res) => {
			let body = '';
			res.on('data', (chunk) => { body += chunk; });
			res.on('end', () => {
				try {
					resolve(JSON.parse(body));
				} catch (error) {
					reject(error);
				}
			});
		}).on('error', reject);
	});
}

async function translateToEnglish(text) {
	const trimmed = (text || '').trim();
	if (!trimmed) {
		return '';
	}

	try {
		const googleUrl = 'https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=en&dt=t&q='
			+ encodeURIComponent(trimmed);
		const data = await httpsGetJson(googleUrl);
		const translated = Array.isArray(data?.[0])
			? data[0].map((part) => part?.[0] || '').join('')
			: '';
		if (translated) {
			return translated;
		}
	} catch (error) {
		console.error('Google translation error:', error.message);
	}

	try {
		const memoryUrl = 'https://api.mymemory.translated.net/get?q='
			+ encodeURIComponent(trimmed)
			+ '&langpair=fr|en';
		const data = await httpsGetJson(memoryUrl);
		return data.responseData?.translatedText || trimmed;
	} catch (error) {
		console.error('MyMemory translation error:', error.message);
		return trimmed;
	}
}

function backfillProjectTranslations() {
	db.all(
		`SELECT id, description FROM projects
		 WHERE description IS NOT NULL AND TRIM(description) != ''
		 AND (descriptionEn IS NULL OR TRIM(descriptionEn) = '')`,
		[],
		async (err, rows) => {
			if (err || !rows?.length) {
				return;
			}

			for (const row of rows) {
				try {
					const descriptionEn = await translateToEnglish(row.description);
					db.run('UPDATE projects SET descriptionEn = ? WHERE id = ?', [descriptionEn, row.id]);
				} catch (error) {
					console.error('Backfill translation error:', error.message);
				}
			}
		}
	);
}

// Multer configuration for file uploads
const storage = multer.diskStorage({
	destination: (req, file, cb) => {
		cb(null, 'uploads/');
	},
	filename: (req, file, cb) => {
		const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
		cb(null, uniqueSuffix + path.extname(file.originalname));
	}
});

const upload = multer({ 
	storage: storage,
	fileFilter: (req, file, cb) => {
		const allowedMimes = ['image/jpeg', 'image/png', 'image/webp', 'audio/mpeg', 'audio/wav'];
		if (allowedMimes.includes(file.mimetype)) {
			cb(null, true);
		} else {
			cb(new Error('Invalid file type'));
		}
	}
});

// Middleware to verify JWT
function verifyToken(req, res, next) {
	const token = req.headers['authorization']?.split(' ')[1];
	
	if (!token) {
		return res.status(401).json({ error: 'Token required' });
	}

	jwt.verify(token, JWT_SECRET, (err, decoded) => {
		if (err) {
			return res.status(403).json({ error: 'Invalid token' });
		}
		req.userId = decoded.id;
		next();
	});
}

// AUTH ROUTES
app.post('/api/auth/register', (req, res) => {
	const { username, email, password } = req.body;

	if (!username || !email || !password) {
		return res.status(400).json({ error: 'All fields are required' });
	}

	const hashedPassword = bcrypt.hashSync(password, 10);

	db.run(
		'INSERT INTO users (username, email, password) VALUES (?, ?, ?)',
		[username, email, hashedPassword],
		function(err) {
			if (err) {
				return res.status(400).json({ error: 'User already exists' });
			}

			const token = jwt.sign({ id: this.lastID }, JWT_SECRET, { expiresIn: '7d' });
			res.json({ token, userId: this.lastID });
		}
	);
});

app.post('/api/auth/login', (req, res) => {
	const { username, password } = req.body;

	if (!username || !password) {
		return res.status(400).json({ error: 'Username and password required' });
	}

	db.get('SELECT * FROM users WHERE username = ?', [username], (err, user) => {
		if (err || !user) {
			return res.status(401).json({ error: 'Invalid credentials' });
		}

		const isPasswordValid = bcrypt.compareSync(password, user.password);
		if (!isPasswordValid) {
			return res.status(401).json({ error: 'Invalid credentials' });
		}

		const token = jwt.sign({ id: user.id }, JWT_SECRET, { expiresIn: '7d' });
		res.json({ token, userId: user.id });
	});
});

// PROJECTS ROUTES

// Get all public projects
app.get('/api/projects', (req, res) => {
	db.all('SELECT * FROM projects ORDER BY createdAt DESC', [], (err, rows) => {
		if (err) {
			return res.status(500).json({ error: err.message });
		}
		res.json(rows);
	});
});

// Get user's projects
app.get('/api/projects/user/:userId', verifyToken, (req, res) => {
	db.all('SELECT * FROM projects WHERE userId = ? ORDER BY createdAt DESC', [req.userId], (err, rows) => {
		if (err) {
			return res.status(500).json({ error: err.message });
		}
		res.json(rows);
	});
});

// Create project
app.post('/api/projects', verifyToken, upload.fields([
	{ name: 'image', maxCount: 1 },
	{ name: 'audio', maxCount: 1 }
]), async (req, res) => {
	const { title, description, category } = req.body;
	const imageUrl = req.files?.image?.[0]?.filename;
	const audioUrl = req.files?.audio?.[0]?.filename;

	if (!title || !category) {
		return res.status(400).json({ error: 'Title and category are required' });
	}

	let descriptionEn = '';
	try {
		descriptionEn = await translateToEnglish(description);
	} catch (error) {
		console.error('Translation error:', error.message);
	}

	db.run(
		'INSERT INTO projects (userId, title, description, descriptionEn, category, imageUrl, audioUrl) VALUES (?, ?, ?, ?, ?, ?, ?)',
		[req.userId, title, description, descriptionEn, category, imageUrl, audioUrl],
		function(err) {
			if (err) {
				return res.status(500).json({ error: err.message });
			}
			res.json({ 
				id: this.lastID, 
				title, 
				description,
				descriptionEn,
				category, 
				imageUrl, 
				audioUrl 
			});
		}
	);
});

// Update project
app.put('/api/projects/:id', verifyToken, upload.fields([
	{ name: 'image', maxCount: 1 },
	{ name: 'audio', maxCount: 1 }
]), async (req, res) => {
	const { id } = req.params;
	const { title, description, category } = req.body;
	const imageUrl = req.files?.image?.[0]?.filename;
	const audioUrl = req.files?.audio?.[0]?.filename;

	let descriptionEn = '';
	try {
		descriptionEn = await translateToEnglish(description);
	} catch (error) {
		console.error('Translation error:', error.message);
	}

	// Verify ownership
	db.get('SELECT userId FROM projects WHERE id = ?', [id], (err, project) => {
		if (err || !project || project.userId !== req.userId) {
			return res.status(403).json({ error: 'Unauthorized' });
		}

		let query = 'UPDATE projects SET title = ?, description = ?, descriptionEn = ?, category = ?';
		let params = [title, description, descriptionEn, category];

		if (imageUrl) {
			query += ', imageUrl = ?';
			params.push(imageUrl);
		}
		if (audioUrl) {
			query += ', audioUrl = ?';
			params.push(audioUrl);
		}

		query += ' WHERE id = ?';
		params.push(id);

		db.run(query, params, (err) => {
			if (err) {
				return res.status(500).json({ error: err.message });
			}
			res.json({ id, title, description, descriptionEn, category, imageUrl, audioUrl });
		});
	});
});

// Delete project
app.delete('/api/projects/:id', verifyToken, (req, res) => {
	const { id } = req.params;

	// Verify ownership
	db.get('SELECT userId FROM projects WHERE id = ?', [id], (err, project) => {
		if (err || !project || project.userId !== req.userId) {
			return res.status(403).json({ error: 'Unauthorized' });
		}

		db.run('DELETE FROM projects WHERE id = ?', [id], (err) => {
			if (err) {
				return res.status(500).json({ error: err.message });
			}
			res.json({ success: true });
		});
	});
});

app.listen(PORT, () => {
	console.log(`Server running on http://localhost:${PORT}`);
});
