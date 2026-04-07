const path = require('path');
const mongoose = require('mongoose');
const dotenv = require('dotenv');

// Load environment variables from repo root (same as Vercel api handler)
dotenv.config({ path: path.join(__dirname, '..', '.env') });

const app = require('./app');
const { getMongoConnectionOptions } = require('./mongoConnectionOptions');
const { startQuizScheduler } = require('./jobs/quizScheduler');

const PORT = parseInt(process.env.PORT, 10) || 5005;

const startServer = (port) => {
  const server = app.listen(port, () => {
    console.log(`Server running on port ${port}`);
    startQuizScheduler();
  });

  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      const nextPort = port + 1;
      if (nextPort < 65536) {
        console.log(`Port ${port} is already in use, trying ${nextPort}...`);
        startServer(nextPort);
      } else {
        console.error('No available ports found');
      }
    } else {
      console.error('Server error:', err);
    }
  });

  return server;
};

const mongoUri = (process.env.MONGODB_URI || 'mongodb://localhost:27017/quiz-platform').trim();

mongoose
  .connect(mongoUri, getMongoConnectionOptions())
  .then(() => {
    console.log('Connected to MongoDB');
    startServer(PORT);
  })
  .catch((err) => console.error('MongoDB connection error:', err));

module.exports = app;
