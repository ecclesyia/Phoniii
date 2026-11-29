const os = require('os');
const express = require('express');
const https = require('https');
const selfsigned = require('selfsigned');
const { Server } = require('socket.io');
const path = require('path');

// Generating certificate before server
const app = express();
const pems = selfsigned.generate([{ name: 'commonName', value: 'localhost' }], { days: 365});
const server = https.createServer({ key: pems.private, cert: pems.cert}, app);

const io = new Server(server);

// Serve the PC screen page at "/" and the phone controller at "/controller"
app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'screen.html')));
app.get('/controller', (req, res) => res.sendFile(path.join(__dirname, 'controller.html')));

function getLocalIP(){
  const nets = os.networkInterfaces();
  for(const name of Object.keys(nets)){
    for(const net of nets[name]){
      // Finding the real WIFI/LAN Ipv4 address (by skipping interval)
      if(net.family === 'IPv4' && !net.internal){
        return net.address;
      }
    }
  }
  return 'localhost';
}

io.on('connection', (socket) => {
  console.log('Device connected:', socket.id);

  const controllerUrl=`https://${getLocalIP()}:3000/controller`;
  socket.emit('serverInfo', controllerUrl);
  console.log(getLocalIP());

  // Forward phone tilt data to the PC screen
  socket.on('tilt', (data) => {
    socket.broadcast.emit('updateCursor', { id: socket.id, x: data.x, y: data.y} );
  });

  // Forward button presses to the PC screen
  socket.on('button', (btn) => {
    socket.broadcast.emit('buttonPress', { id: socket.id, btn: btn });
  });

  socket.on('disconnect', () => {
    socket.broadcast.emit('playerLeft', socket.id);
  });
});

server.listen(3000, () => {
  console.log('Server running! Open https://localhost:3000 on your PC.');
});