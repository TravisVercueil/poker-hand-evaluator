const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;


app.use(express.json()); 
app.use(express.urlencoded({ extended: true })); 
app.use(express.static('public'));

// routes
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// endpoint to check if the server is running
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    message: 'Poker Hand Evaluator API is running',
    timestamp: new Date().toISOString()
  });
});

// start server
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
