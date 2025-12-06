require('dotenv').config();
const express = require('express');
const bodyParser = require('body-parser');
const path = require('path');
const http = require('http');
const mongoose = require('mongoose');
const cors = require('cors');

// Import Routes
const steamRoutes = require('./server/routes/steam');
const gamesRoutes = require('./server/routes/games');
const userRoutes = require('./server/routes/user');

const app = express();

// Middleware
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: false }));
app.use(cors()); // Ang needsto talk to Node!

// DB Connect
mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log('Connected to MongoDB!');
  })
  .catch((err) => {
    console.log('Connection failed!', err);
  });

// API Routes
app.use('/api/steam', steamRoutes);
app.use('/api/games', gamesRoutes);
app.use('/api/user', userRoutes);

// Serve Angular App (for Production/Render)
app.use(express.static(path.join(__dirname, 'dist/true-gamer-search/browser')));

// Catch-all route to serve Angular index.html
app.get(/.*/, (req, res) => {
  res.sendFile(path.join(__dirname, 'dist/true-gamer-search/browser/index.html'));
});

// Start Server
const port = process.env.PORT || 3000;
app.set('port', port);
const server = http.createServer(app);

server.listen(port, () => {
  console.log(`True Gamer Search API running on localhost:${port}`);
});