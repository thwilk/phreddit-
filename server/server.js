// server.js
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

// Import routes
const communityRoutes = require('./routes/communityRoutes');
const postRoutes = require('./routes/postRoutes');
const commentRoutes = require('./routes/commentRoutes.js');
const linkFlairRoutes = require('./routes/linkFlairRoutes');

// Initialize Express
const app = express();
const PORT = 8000;

// Middleware
app.use(cors({ origin: 'http://localhost:3000' }));
app.use(express.json());
app.use('/api/linkFlairs', linkFlairRoutes);


// MongoDB Connection
mongoose.connect('mongodb://127.0.0.1:27017/phreddit', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});
mongoose.connection.on('connected', () => console.log('Connected to MongoDB'));
mongoose.connection.on('error', (err) => console.error('MongoDB connection error:', err));

// Routes
app.use('/api/communities', communityRoutes);
app.use('/api/posts', postRoutes);
app.use('/api/comments', commentRoutes);
app.use('/api/linkflairs', linkFlairRoutes);

// Start Server
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));

// Disconnect Database on Server Close
process.on('SIGINT', async () => {
  await mongoose.connection.close();
  console.log('Server closed. Database instance disconnected.');
  process.exit(0);
});

// Global error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'An internal server error occurred.' });
});
