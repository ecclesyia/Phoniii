# Phoniii

**Phoniii** is a real-time, dual-screen console platform inspired by the **Nintendo Wii** and **Nintendo Switch**. It turns any smartphone browser (or installable PWA) into a wireless motion controller—with gyroscope aiming, shake-to-reload, D-Pad, hold/release buttons, haptic feedback, and dynamic second-screen tools—while your PC browser (or **Godot Engine 4**) acts as the TV/console screen.

---

## Screenshots

| PC Console Screen (`screen.html`) | Phone Controller (`controller.html`) |
| :---: | :---: |
| ![PC Console Screen](assets/pc-screen.png) | <img src="assets/phone-controller.jpg" alt="Phone Controller" width="240" /> |

---

## Features

- **Zero-Install Mobile Controller & Installable PWA:** Scan the on-screen QR code to play instantly in your mobile browser, or tap **Add to Home Screen** (`manifest.json`) to launch Phoniii as a fullscreen standalone app.
- **4-Letter Room Codes & QR Auto-Join:** Powered by Socket.io Rooms and `URLSearchParams`, multiple hosts can run isolated rooms while phones auto-join via QR code or manual 4-letter code entry.
- **Wi-Fi & Bluetooth PAN Connection Switcher:** Automatically detects active LAN/Wi-Fi and Windows **Bluetooth Network Connection (PAN)** adapters, letting you switch QR codes on the fly for offline/zero-router play.
- **Wii Home Menu Lobby:** Point your phone at Game Channel tiles on the PC screen and press **`A`** (`document.elementFromPoint`) to launch games directly from across the room.
- **3 Built-In Arcade Mini-Games + Web Audio Synth SFX:**
  - **Target Practice:** 30-second countdown match, bouncing moving target, live multiplayer leaderboard, 5-round ammo, and Wii shake-to-reload.
  - **EMF Ghost Radar:** Bidirectional PC → Phone second-screen tool—sweep the dark PC screen while your phone transforms into a glowing **EMF Level 1–5** radar that vibrates when locked onto the invisible ghost.
  - **Wii Pong Duel:** Real-time 2-Player paddle & ball bounce physics (with an automatic Lerp AI CPU opponent when playing solo!).
- **Smooth Gyroscope Aiming & 60 FPS D-Pad:** Relative `alpha`/`beta` tilt tracking with 360° wrap-around, Lerp (Low-Pass Filter) smoothing, 0ms Pointer Events (`pointerdown` / `pointerup`), and a 60 FPS `requestAnimationFrame` loop.
- **Rust WebSocket Relay & Godot Engine 4 3D Client:** Includes an async **Rust** (`tokio` + `axum`) WebSocket broadcast server bridged from `server.js` directly into a **Godot 4** 3D scene (`WebSocketPeer`) so tilting your phone rotates a 3D object in real time.

---

## Architecture

```text
+---------------------------+        HTTPS / Socket.io        +---------------------------+
|     Phone Browser / PWA   |  <--- tilt, buttons, EMF --->   |   Node.js HTTPS Server    |
|     (controller.html)     |                                 |        (server.js)        |
+---------------------------+                                 +------+-------------+------+
                                                                     |             |
                                                    Socket.io Rooms  |             | Native WebSocket
                                                                     v             v
                                                      +------------------+   +---------------------------+
                                                      | PC Web Console   |   | Rust Relay (tokio + axum) |
                                                      |  (screen.html)   |   |    (rust-server/main.rs)  |
                                                      +------------------+   +-------------+-------------+
                                                                                           |
                                                                                           | ws://127.0.0.1:3001/ws
                                                                                           v
                                                                             +---------------------------+
                                                                             |  Godot Engine 4 3D Client |
                                                                             |      (godot-client/)      |
                                                                             +---------------------------+
```

---

## Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) (v22+ recommended for native `WebSocket` bridge support)
- A PC and one or more smartphones on the **same Wi-Fi network** (or paired via **Bluetooth Tethering / PAN**)
- *(Optional)* [Rust & Cargo](https://rustup.rs/) for `rust-server/` and [Godot Engine 4](https://godotengine.org/) for `godot-client/`

### Running the Web Console (Node.js)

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

3. **Open the PC Screen & Connect Your Phone(s):**
   - Open `https://localhost:3000` in your PC browser (accept the local self-signed HTTPS warning once, and click anywhere on the page to unlock Web Audio SFX).
   - Scan the **QR Code** on screen (or type the 4-letter Room Code on `/controller`), accept the certificate warning, and tap **`1. Tap to Enable Motion`**.

### Running the Rust Relay + Godot 4 3D Client (Optional)

1. Start the Rust WebSocket server:
   ```bash
   cd rust-server
   cargo run
   ```
2. Start `node server.js` in the project root (it auto-connects to `ws://127.0.0.1:3001/ws`).
3. Open `godot-client/` in **Godot 4** and press **F5** — tilting your phone now rotates the 3D cube in real time!

---

## Project Structure

| Path | Description |
| :--- | :--- |
| `server.js` | Express + HTTPS + Socket.io room server with multi-adapter IP detection (Wi-Fi & Bluetooth PAN) and native WebSocket bridge to Rust. |
| `screen.html` | PC Console OS: Wii Menu Lobby, QR/adapter switcher, P1–P4 multiplayer engine, Web Audio synth SFX, and 3 playable games (Target Practice, EMF Ghost Radar, Wii Pong Duel). |
| `controller.html` | Mobile PWA controller: Gyroscope smoothing, shake-to-reload, 4-way D-Pad, hold/release `A`/`B` buttons, haptics, and dynamic EMF Radar panel. |
| `manifest.json` | Web App Manifest enabling fullscreen "Add to Home Screen" standalone app installation on Android & iOS. |
| `rust-server/` | High-performance async Rust (`tokio` + `axum`) WebSocket broadcast relay server (`ws://0.0.0.0:3001/ws`). |
| `godot-client/` | Godot Engine 4 3D receiver using `WebSocketPeer` to map live phone motion packets to 3D rotation. |

---

## Roadmap

- [x] **Phase 1:** HTTPS + Socket.io bridge, relative gyro math, multiplayer P1–P4 cursors, auto-IP QR pairing
- [x] **Phase 2:** Lerp pointer smoothing, hold/release Pointer Events, 60 FPS Wii D-Pad, shake-to-reload, Bluetooth PAN switcher
- [x] **Phase 3:** 4-letter Socket.io Room Codes, Wii Home Menu Lobby, bidirectional PC → Phone layouts (**EMF Ghost Radar**)
- [x] **Phase 4:** 30-second Arcade Target Match (moving target + live leaderboard), **Wii Pong Duel** (2P + Lerp CPU Bot), Web Audio API synth sound effects
- [x] **Phase 5:** Installable Mobile PWA (`manifest.json`), async **Rust** (`tokio` + `axum`) WebSocket relay, **Godot Engine 4** 3D client, and live Phone → Rust → Godot bridge
- [ ] **Next:** Native Android APK packaging (Capacitor), pure-Rust TLS/Room server, and expanded 3D Godot mini-games

---

## Libraries, APIs & References

### Node.js & npm Packages
- **[Express](https://expressjs.com/)** (`^5.3.0`) — Serves `screen.html`, `controller.html`, and `manifest.json`.
- **[Socket.IO](https://socket.io/)** (`^4.8.4`) — Real-time bidirectional room-scoped WebSocket messaging.
- **[selfsigned](https://github.com/jfromaniello/selfsigned)** (`^2.4.1`) — Generates in-memory TLS certificates (with SAN support) for local HTTPS sensor access.
- **Node.js Built-ins:** [`https`](https://nodejs.org/api/https.html), [`os`](https://nodejs.org/api/os.html), [`path`](https://nodejs.org/api/path.html), and native `WebSocket` (Node 22+).

### Rust Crates (`rust-server/`)
- **[Tokio](https://tokio.rs/)** (`1.x`) — Asynchronous runtime (`#[tokio::main]`, `tokio::sync::broadcast`, `tokio::select!`).
- **[Axum](https://github.com/tokio-rs/axum)** (`0.8.x`) — Ergonomic web framework and WebSocket upgrade handler.

### Game Engine & Web APIs
- **[Godot Engine 4 (`WebSocketPeer`)](https://docs.godotengine.org/en/stable/classes/class_websocketpeer.html)** — Native GDScript WebSocket client for 3D motion control.
- **[DeviceOrientationEvent](https://developer.mozilla.org/en-US/docs/Web/API/DeviceOrientationEvent)** & **[DeviceMotionEvent](https://developer.mozilla.org/en-US/docs/Web/API/DeviceMotionEvent)** — Smartphone gyroscope aiming and accelerometer shake detection.
- **[Pointer Events API](https://developer.mozilla.org/en-US/docs/Web/API/Pointer_events)** & **[Vibration API](https://developer.mozilla.org/en-US/docs/Web/API/Navigator/vibrate)** — 0ms hold/release buttons and haptic feedback.
- **[Web Audio API (`AudioContext`)](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API)** — Real-time synthesized arcade sound effects with zero audio asset dependencies.
- **[`requestAnimationFrame`](https://developer.mozilla.org/en-US/docs/Web/API/Window/requestAnimationFrame)**, **[`document.elementFromPoint`](https://developer.mozilla.org/en-US/docs/Web/API/Document/elementFromPoint)**, and **[`URLSearchParams`](https://developer.mozilla.org/en-US/docs/Web/API/URLSearchParams)** — 60 FPS game loop, Wii pointer menu clicking, and QR room auto-join.
- **[goQR.me / QR Server API](https://goqr.me/api/)** — Generates the scannable QR code on `screen.html`.

---

## Contributing & Community

Contributions, bug reports, and mini-game ideas are welcome!
- Please read our [Code of Conduct](CODE_OF_CONDUCT.md) before participating.
- See [CONTRIBUTING.md](CONTRIBUTING.md) for the pull request workflow and testing checklist.

---

## License

This alpha release is licensed under the **GNU General Public License v3.0 (GPL-3.0)** — see the [LICENSE](LICENSE) file for details.
