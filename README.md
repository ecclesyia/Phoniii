# Phoniii

**Phoniii** is a real-time, dual-screen web console inspired by the **Nintendo Wii** and **Nintendo Switch**. It turns any smartphone browser into a wireless motion controller (with gyroscope aiming, shake-to-reload, D-Pad, hold/release buttons, and haptic feedback) while your PC browser acts as the TV/console screen—no app installation required.

---

## Screenshots

| PC Console Screen (`screen.html`) | Phone Controller (`controller.html`) |
| :---: | :---: |
| ![PC Console Screen](assets/pc-screen.png) | <img src="assets/phone-controller.jpg" alt="Phone Controller" width="240" /> |

---

## Features

- **Zero-Install Mobile Controller:** Scan the on-screen QR code from any phone on the same Wi-Fi network to join immediately.
- **Smooth Gyroscope Aiming:** Uses relative phone tilt (`alpha` / `beta`) with 360° compass wrap-around handling, one-tap recentering, and an exponential **Lerp (Low-Pass Filter)** to eliminate hand-tremble jitter.
- **Wii Shake-to-Reload & Haptics:** Detects wrist-flick G-forces via the phone's accelerometer to reload ammo, paired with tactile vibration feedback on supported devices.
- **Hold & Release Controls + Virtual D-Pad:** Uses modern Pointer Events (`pointerdown` / `pointerup` / `pointercancel`) for instant 0ms button states and a 4-way D-Pad driven by a 60 FPS `requestAnimationFrame` game loop.
- **Local Multiplayer (P1–P4):** Supports multiple connected phones simultaneously, assigning each player a unique colored cursor, independent ammo/score state, and automatic cleanup when a player disconnects.
- **Auto-IP & Local HTTPS:** Automatically detects the host PC's LAN IPv4 address, generates a self-signed TLS certificate (with SAN support) so mobile browsers unlock hardware motion sensors, and renders a scannable QR code on the PC screen.
- **Built-in Target Shooter Prototype:** Includes a playable target-practice mini-game with 2D bounding-box hit detection, 5-round ammo system, and live score tracking.

---

## Architecture

```text
+---------------------------+        HTTPS / WebSockets        +---------------------------+
|     Phone Browser(s)      |  --- tilt, button (down/up) ---> |   Node.js Relay Server    |
|     (controller.html)     |                                  |        (server.js)        |
+---------------------------+                                  +-------------+-------------+
                                                                             |
                                                       broadcasts per socket.id
                                                       (updateCursor, buttonPress,
                                                        playerLeft, serverInfo)
                                                                             v
                                                               +---------------------------+
                                                               |     PC Browser Screen     |
                                                               |       (screen.html)       |
                                                               +---------------------------+
```

---

## Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) (v18+ recommended)
- A PC and one or more smartphones connected to the **same Wi-Fi network**

### Installation & Running

1. **Clone the repository and install dependencies:**
   ```bash
   git clone https://github.com/ecclesyia/Phoniii.git
   cd Phoniii
   npm install
   ```

2. **Start the HTTPS server:**
   ```bash
   node server.js
   ```
   The terminal will print both your PC URL (`https://localhost:3000`) and your LAN phone controller URL (`https://<YOUR-PC-IP>:3000/controller`).

3. **Open the PC Screen:**
   - Open `https://localhost:3000` in your PC browser.
   - Because the server uses a locally generated self-signed HTTPS certificate, click **Advanced → Proceed to localhost** once.

4. **Connect Your Phone(s):**
   - Scan the **QR Code** displayed on the PC screen (or type the shown `https://<YOUR-PC-IP>:3000/controller` URL).
   - Accept the self-signed certificate warning on your phone browser.
   - Tap **`1. Tap to Enable Motion`** to grant gyroscope/accelerometer access, aim at the yellow target, press **`A`** to shoot, and press **`B`** (or **shake your phone**) to reload!

---

## Project Structure

| File | Description |
| :--- | :--- |
| `server.js` | Express + HTTPS + Socket.io relay server. Handles local IP discovery, self-signed certificate generation, and broadcasting per-player input events. |
| `controller.html` | Mobile web controller UI. Captures `DeviceOrientation`, `DeviceMotion`, D-Pad, and `A`/`B` button events, applies pointer smoothing, and triggers haptic vibration. |
| `screen.html` | PC console display. Renders the QR code, manages the `players` dictionary (P1–P4), runs the 60 FPS `requestAnimationFrame` loop, and hosts the target-shooting mini-game. |
| `package.json` | Project metadata and npm dependencies. |

---

## Roadmap

### Phase 1: Core Bridge & Playable Prototype
- [x] HTTPS + Socket.io real-time communication bridge
- [x] Relative gyroscope pointer math with 360° wrap-around & screen clamping
- [x] Target-shooting mini-game with hit detection, ammo, shake-to-reload, and haptics
- [x] Auto-IP detection, scannable QR code, and multiplayer player slots (P1–P4)

### Phase 2: Pro Controller Feel & Bluetooth Connection
- [x] **Pointer Smoothing (Lerp / Low-Pass Filter):** Smooth cursor movement without raw sensor jitter
- [x] **Hold vs. Release Buttons (`pointerdown` / `pointerup`):** True hold/release state tracking
- [x] **Virtual Wii D-Pad:** 4-way movement controls running in a 60 FPS game loop
- [ ] **Bluetooth Connection Mode (Offline / Zero-Wi-Fi Play):**
  - [ ] **Bluetooth PAN (Personal Area Network):** Detect Windows Bluetooth network adapter IP alongside Wi-Fi and add a live Wi-Fi / Bluetooth QR switcher
  - [ ] **Web Bluetooth API (`navigator.bluetooth`):** Direct BLE GATT controller support on the PC screen

### Phase 3: Console Lobby & Room System
- [ ] 4-letter Room Codes using Socket.io Rooms
- [ ] Wii/Switch-style Home Menu lobby with player nicknames & game selection
- [ ] Dynamic phone controller layouts per game genre (Shooter, Racing Wheel, Paddle)

### Phase 4: Mini-Game Pack
- [ ] Expanded Target Shootout (timer, moving targets, P1 vs. P2 scoreboard)
- [ ] Wii Tennis / Pong Duel
- [ ] Tilt Kart / Balance Maze

### Phase 5: Native App, Game Engine & Systems Upgrades
- [ ] Optional downloadable mobile app wrapper (Capacitor / Tauri Mobile)
- [ ] Godot Engine 3D PC client connected to the same WebSocket relay
- [ ] High-performance Rust backend rewrite (`tokio` + `axum`)

---

## Libraries, APIs & References

### npm Packages
- **[Express](https://expressjs.com/)** (`^5.3.0`) — Minimal Node.js web framework used to serve `screen.html` and `controller.html`.
- **[Socket.IO](https://socket.io/)** (`^4.8.4`) — Real-time, bidirectional WebSocket library powering low-latency tilt, button, and player lifecycle events between phones and the PC screen.
- **[selfsigned](https://github.com/jfromaniello/selfsigned)** (`^2.4.1`) — Generates in-memory self-signed X.509 SSL/TLS certificates (with Subject Alternative Names for `localhost` and LAN IPs) so mobile browsers allow secure-context motion sensor APIs over local Wi-Fi.

### Node.js Built-in Modules
- **[`https`](https://nodejs.org/api/https.html)** — Runs the encrypted HTTPS server required by modern mobile browsers for sensor access.
- **[`os`](https://nodejs.org/api/os.html)** — Uses `os.networkInterfaces()` to automatically detect the PC's LAN IPv4 address while filtering out virtual adapters.
- **[`path`](https://nodejs.org/api/path.html)** — Resolves cross-platform file paths when serving HTML files.

### Web & Browser APIs
- **[DeviceOrientationEvent](https://developer.mozilla.org/en-US/docs/Web/API/DeviceOrientationEvent)** — Reads smartphone gyroscope orientation (`alpha`, `beta`, `gamma`) for motion pointer aiming and handles iOS 13+ `requestPermission()`.
- **[DeviceMotionEvent](https://developer.mozilla.org/en-US/docs/Web/API/DeviceMotionEvent)** — Reads accelerometer data (`accelerationIncludingGravity`) to detect shake-to-reload gestures.
- **[Pointer Events API](https://developer.mozilla.org/en-US/docs/Web/API/Pointer_events)** — Unified `pointerdown`, `pointerup`, and `pointercancel` events for instant touch and mouse button hold/release states.
- **[Vibration API (`navigator.vibrate`)](https://developer.mozilla.org/en-US/docs/Web/API/Navigator/vibrate)** — Triggers haptic feedback on Android devices when pressing controller buttons.
- **[`window.requestAnimationFrame`](https://developer.mozilla.org/en-US/docs/Web/API/Window/requestAnimationFrame)** — Drives the smooth 60 FPS game loop for continuous D-Pad cursor movement.

### External Services
- **[goQR.me / QR Server API](https://goqr.me/api/)** (`api.qrserver.com`) — Generates the scannable QR code image on `screen.html` from the detected local controller URL.

---

## Contributing & Community

Contributions, bug reports, and mini-game ideas are welcome!
- Please read our [Code of Conduct](CODE_OF_CONDUCT.md) before participating.
- See [CONTRIBUTING.md](CONTRIBUTING.md) for the pull request workflow and testing checklist.

---

## License

This alpha release is licensed under the **GNU General Public License v3.0 (GPL-3.0)** — see the [LICENSE](LICENSE) file for details.

