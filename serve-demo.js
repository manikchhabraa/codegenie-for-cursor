#!/usr/bin/env node

// Simple HTTP server to serve the demo page
// Run: node serve-demo.js

const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 3000;
const DEMO_FILE = path.join(__dirname, 'example-demo.html');

const server = http.createServer((req, res) => {
  if (req.url === '/' || req.url === '/index.html') {
    fs.readFile(DEMO_FILE, 'utf8', (err, data) => {
      if (err) {
        res.writeHead(500, { 'Content-Type': 'text/plain' });
        res.end('Error loading demo file');
        return;
      }
      
      res.writeHead(200, { 'Content-Type': 'text/html' });
      res.end(data);
    });
  } else {
    res.writeHead(404, { 'Content-Type': 'text/plain' });
    res.end('Not found');
  }
});

server.listen(PORT, () => {
  console.log('🚀 CodeGenie for Cursor Demo Server');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log(`📍 Server running at: http://localhost:${PORT}`);
  console.log('');
  console.log('📋 Next steps:');
  console.log('1. Open http://localhost:3000 in Chrome');
  console.log('2. Click the CodeGenie for Cursor extension icon');
  console.log('3. Click any element to edit it!');
  console.log('');
  console.log('Press Ctrl+C to stop');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
});

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`❌ Port ${PORT} is already in use.`);
    console.error('Try: kill -9 $(lsof -ti:3000)');
  } else {
    console.error('❌ Server error:', err.message);
  }
  process.exit(1);
});

