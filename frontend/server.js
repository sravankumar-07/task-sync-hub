// ============================================================
// Task Sync Hub - Frontend Server
// Simple Express server to serve static files
// ============================================================

const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = 3000;

// Enable CORS
app.use(cors());

// Serve static files from current directory
app.use(express.static(__dirname));

// Route all requests to index.html for SPA behavior
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, req.path));
});

// Start server
app.listen(PORT, () => {
    console.log('==================================================');
    console.log('Task Sync Hub - Frontend Server');
    console.log('==================================================');
    console.log(`Server running on: http://localhost:${PORT}`);
    console.log('');
    console.log('Open your browser and go to:');
    console.log(`  http://localhost:${PORT}`);
    console.log('');
    console.log('Press CTRL+C to stop the server');
    console.log('==================================================');
});
