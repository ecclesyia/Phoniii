const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

// Serve the PC screen page at "/" and the phone controller at "/controller"
app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'screen.html')));
app.get('/controller', (req, res) => res.sendFile(path.join(__dirname, 'controller.html')));

io.on('connection', (socket) => {
  console.log('Device connected:', socket.id);

  // Forward phone tilt data to the PC screen
  socket.on('tilt', (data) => {
    socket.broadcast.emit('updateCursor', data);
  });

  // Forward button presses to the PC screen
  socket.on('button', (btn) => {
    socket.broadcast.emit('buttonPress', btn);
  });
});

server.listen(3000, () => {
  console.log('Server running! Open http://localhost:3000 on your PC.');
});
