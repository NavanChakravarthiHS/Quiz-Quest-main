const express = require('express');
const cors = require('cors');
const { connectDbMiddleware } = require('./dbConnect');

// Route imports
const authRoutes = require('./routes/auth');
const quizRoutes = require('./routes/quiz');
const questionBankRoutes = require('./routes/questionBank');
const adminRoutes = require('./routes/admin');

const app = express();

// Middleware — DB must run before routes (see api/index.js: route handlers never reached middleware registered after routes)
app.use(cors());
app.use(connectDbMiddleware());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/quiz', quizRoutes);
app.use('/api/question-bank', questionBankRoutes);
app.use('/api/admin', adminRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Quiz Platform Backend is running' });
});

module.exports = app;


