const express = require('express');
const bcrypt = require('bcrypt');
const cors = require('cors');
const fs = require('fs').promises;
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Admin credentials from environment variables with bcrypt hashing
const ADMIN_USERNAME = process.env.ADMIN_USERNAME || 'admin';
const ADMIN_PASSWORD_HASH = process.env.ADMIN_PASSWORD_HASH || '$2b$12$xeJadaRKq..YqH3HxzgnYeHcWeTI7g2ccvko7e0libKCJwszk6l2e'; // Default: zenlock123

// Simple session storage (in production, use Redis or database)
const activeSessions = new Set();

// File to store pastes
const PASTES_FILE = 'pastes.json';

// Initialize pastes file if it doesn't exist
async function initializePastesFile() {
  try {
    await fs.access(PASTES_FILE);
  } catch (error) {
    // File doesn't exist, create it with empty array
    await fs.writeFile(PASTES_FILE, JSON.stringify([]));
    console.log('Created pastes.json file');
  }
}

// Helper function to read pastes from file
async function readPastes() {
  try {
    const data = await fs.readFile(PASTES_FILE, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error reading pastes:', error);
    return [];
  }
}

// Helper function to write pastes to file
async function writePastes(pastes) {
  try {
    await fs.writeFile(PASTES_FILE, JSON.stringify(pastes, null, 2));
  } catch (error) {
    console.error('Error writing pastes:', error);
    throw error;
  }
}

// Generate unique ID for pastes
function generateUniqueId() {
  return Math.random().toString(36).substr(2, 9) + Date.now().toString(36);
}

// Generate session token
function generateSessionToken() {
  return Math.random().toString(36).substr(2, 15) + Date.now().toString(36);
}

// Authentication middleware
function requireAuth(req, res, next) {
  const token = req.headers.authorization?.replace('Bearer ', '');
  
  if (!token || !activeSessions.has(token)) {
    return res.status(401).json({ 
      success: false, 
      message: 'Authentication required' 
    });
  }
  
  next();
}

// API Routes

// Admin login endpoint
app.post('/api/login', async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ 
        success: false, 
        message: 'Username and password are required' 
      });
    }

    // Verify admin credentials with bcrypt
    if (username === ADMIN_USERNAME && await bcrypt.compare(password, ADMIN_PASSWORD_HASH)) {
      // Generate session token
      const token = generateSessionToken();
      activeSessions.add(token);
      
      // Auto-expire token after 24 hours
      setTimeout(() => {
        activeSessions.delete(token);
      }, 24 * 60 * 60 * 1000);
      
      res.json({ 
        success: true, 
        message: 'Login successful',
        token: token
      });
    } else {
      res.status(401).json({ 
        success: false, 
        message: 'Invalid credentials' 
      });
    }
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error' 
    });
  }
});

// Create new paste endpoint (protected route)
app.post('/api/createPaste', requireAuth, async (req, res) => {
  try {
    const { title, content, password } = req.body;

    if (!title || !content || !password) {
      return res.status(400).json({ 
        success: false, 
        message: 'Title, content, and password are required' 
      });
    }

    // Hash the password for security
    const saltRounds = 12;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    // Generate unique ID
    const id = generateUniqueId();

    // Create paste object
    const paste = {
      id,
      title,
      content,
      password: hashedPassword,
      createdAt: new Date().toISOString()
    };

    // Read existing pastes
    const pastes = await readPastes();
    
    // Add new paste
    pastes.push(paste);
    
    // Save to file
    await writePastes(pastes);

    console.log(`Created new paste: ${id} - ${title}`);

    res.json({ 
      success: true, 
      id, 
      message: 'Paste created successfully' 
    });
  } catch (error) {
    console.error('Create paste error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error' 
    });
  }
});

// Get paste endpoint (with password verification)
app.post('/api/getPaste', async (req, res) => {
  try {
    const { id, password } = req.body;

    if (!id || !password) {
      return res.status(400).json({ 
        success: false, 
        message: 'ID and password are required' 
      });
    }

    // Read pastes
    const pastes = await readPastes();
    
    // Find paste by ID
    const paste = pastes.find(p => p.id === id);

    if (!paste) {
      return res.status(404).json({ 
        success: false, 
        message: 'Paste not found' 
      });
    }

    // Verify password
    const passwordMatch = await bcrypt.compare(password, paste.password);

    if (!passwordMatch) {
      return res.status(401).json({ 
        success: false, 
        message: 'Incorrect password' 
      });
    }

    // Return paste data (without password)
    res.json({ 
      success: true, 
      paste: {
        id: paste.id,
        title: paste.title,
        content: paste.content,
        createdAt: paste.createdAt
      }
    });
  } catch (error) {
    console.error('Get paste error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error' 
    });
  }
});

// Serve frontend files
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.get('/admin/login', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'admin', 'login.html'));
});

app.get('/admin/dashboard', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'admin', 'dashboard.html'));
});

app.get('/view/:id', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'view', 'index.html'));
});

// Initialize and start server
async function startServer() {
  await initializePastesFile();
  
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ZenLock server running on port ${PORT}`);
    console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
  });
}

startServer().catch(console.error);