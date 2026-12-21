const os = require('os');
const express = require('express');
const https = require('https');
const selfsigned = require('selfsigned');
const { Server } = require('socket.io');
const path = require('path');

function getLocalIPs() {
  const nets = os.networkInterfaces();
  const virtualPattern = /vEthernet|WSL|Hyper-V|VirtualBox|VMware|Docker|Loopback|Tailscale|ZeroTier|Hamachi|VPN/i;
  const preferred = [];
  const fallback = [];

  for (const name of Object.keys(nets)) {
    for (const net of nets[name]) {
      if (net.family === 'IPv4' && !net.internal && !net.address.startsWith('169.254.')) {
        if (!virtualPattern.test(name)) {
          preferred.push(net.address);
        } else {
          fallback.push(net.address);
        }
      }
    }
  }
  return [...preferred, ...fallback];
}

function getLocalIP() {
  const ips = getLocalIPs();
  return ips[0] || 'localhost';
}

function getConnectionOptions() {
  const options = [];
  const nets = os.networkInterfaces();
  const virtualPattern = /vEthernet|WSL|Hyper-V|VirtualBox|VMware|Docker|Loopback|Tailscale|ZeroTier|Hamachi|VPN/i;
  for(const name of Object.keys(nets)){
    for(const net of nets[name]){
      if(net.family === 'IPv4' && !net.internal && !net.address.startsWith('169.254.') && !virtualPattern.test(name)){
        const isBluetooth = /bluetooth/i.test(name);

        options.push({
          label: isBluetooth ? 'Bluetooth' : name,
          type: isBluetooth ? 'bluetooth' : 'wifi',
          url: `https://${net.address}:3000/controller`
        })
      }
    }
  }
  return options;
}

// Generating certificate before server
const app = express();
const localIP = getLocalIP();
const altNames = [
  { type: 2, value: 'localhost' },
  { type: 7, ip: '127.0.0.1' },
  ...getLocalIPs().map((ip) => ({ type: 7, ip })),
];
const pems = selfsigned.generate(
  [{ name: 'commonName', value: localIP }],
  {
    keySize: 2048,
    days: 365,
    algorithm: 'sha256',
    extensions: [{ name: 'subjectAltName', altNames }],
  }
);
const server = https.createServer({ key: pems.private, cert: pems.cert }, app);

const io = new Server(server);

// Serve the PC screen page at "/" and the phone controller at "/controller"
app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'screen.html')));
app.get('/controller', (req, res) => res.sendFile(path.join(__dirname, 'controller.html')));

app.get('/manifest.json', (req, res) => res.sendFile(path.join(__dirname, 'manifest.json')));

// Making a waiting room
function generateRoomCode(){
  const letters = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  let code = '';
  for(let i = 0; i < 4; i++){
    const randomIndex = Math.floor(Math.random() * letters.length);
    code += letters[randomIndex]; 
  }
  return code;
}

let rustWs = null;
function connectRustBridge(){
  rustWs = new WebSocket('ws://127.0.0.1:3001/ws');
  rustWs.onopen = () => console.log('Connected to Rust WebSocket');
  rustWs.onerror = () => {}; // Rust isn't responding
  rustWs.onclose = () => setTimeout(connectRustBridge, 3000); // retry every 3s
}

connectRustBridge();

io.on('connection', (socket) => {
  console.log('Device connected:', socket.id);

  const controllerUrl = `https://${getLocalIP()}:3000/controller`;
  socket.emit('serverInfo', controllerUrl);
  socket.emit('connectionOptions', getConnectionOptions());
  console.log(getLocalIP());

  socket.on('hostRoom', () => {
    const code = generateRoomCode();
    socket.roomCode = code;
    socket.join(code);
    socket.emit('roomCreated', code);
  })

  // if Phone wanna join
  socket.on('joinRoom', (code) => {
    const cleanCode = code.trim().toUpperCase();
    socket.roomCode = cleanCode;
    socket.join(cleanCode);
    socket.emit('roomJoined', cleanCode);
  })

  // Forward phone tilt data to the PC screen
  socket.on('tilt', (data) => {
    if(rustWs && rustWs.readyState === WebSocket.OPEN){rustWs.send(JSON.stringify({type: 'tilt', x:data.x, y:data.y}));}
    if(!socket.roomCode){return;}
    socket.to(socket.roomCode).emit('updateCursor', { id: socket.id, x: data.x, y: data.y });
  });

  // Forward button presses to the PC screen
  socket.on('button', (data) => {
    if(rustWs && rustWs.readyState === WebSocket.OPEN){rustWs.send(JSON.stringify({type: 'button', btn:data.btn, state:data.state}));}
    if(!socket.roomCode){return;}
    socket.to(socket.roomCode).emit('buttonPress', { id: socket.id, btn: data.btn, state: data.state });
  });

  // reverse relays
  socket.on('setLayout', (layout) => {
    if(!socket.roomCode) return;
    socket.to(socket.roomCode).emit('layoutChange', layout);
  });

  socket.on('emfUpdate', (data) => {
    if(!socket.roomCode) return;
    socket.to(socket.roomCode).emit('emfSignal', data);
  });

  socket.on('disconnect', () => {
    if(!socket.roomCode){return;}
    socket.to(socket.roomCode).emit('playerLeft', socket.id);
  });
});

server.listen(3000, '0.0.0.0', () => {
  console.log('Server running! Open https://localhost:3000 on your PC.');
  console.log(`Phone controller URL: https://${localIP}:3000/controller`);
});