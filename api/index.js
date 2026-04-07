const dotenv = require('dotenv');
const path = require('path');
const express = require('express');
const fs = require('fs');
const { execSync } = require('child_process');

// Load environment variables before requiring the app (consistent path on Vercel and local)
dotenv.config({ path: path.join(__dirname, '..', '.env') });

// Validate required env vars in production before loading routes
if (process.env.NODE_ENV === 'production') {
  if (!process.env.MONGODB_URI || !String(process.env.MONGODB_URI).trim()) {
    throw new Error('MONGODB_URI is required for production deployment');
  }
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
    throw new Error('JWT_SECRET must be set and at least 32 characters in production');
  }
}

const app = require('../backend/app');

const isVercel = Boolean(process.env.VERCEL);

// Build frontend if missing (local only). On Vercel, `buildCommand` + outputDirectory serve the UI.
const frontendDistPath = path.join(__dirname, '..', 'frontend', 'dist');
if (!fs.existsSync(frontendDistPath) && !isVercel) {
  console.log('Building frontend...');
  try {
    execSync('cd ../frontend && npm install && npm run build', {
      stdio: 'inherit',
      cwd: path.join(__dirname, '..')
    });
    console.log('Frontend built successfully');
  } catch (error) {
    console.error('Failed to build frontend:', error.message);
  }
}

// On Vercel with outputDirectory + rewrites, the CDN serves `frontend/dist`; this handler is only for /api/*.
if (!isVercel) {
  app.use(express.static(frontendDistPath));
  app.get('*', (req, res) => {
    const indexPath = path.join(frontendDistPath, 'index.html');
    if (fs.existsSync(indexPath)) {
      res.sendFile(indexPath);
    } else {
      res.status(404).send('Frontend not built yet. Please wait...');
    }
  });
}

module.exports = app;
