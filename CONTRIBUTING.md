# Contributing to Phoniii

Thank you for your interest in contributing to **Phoniii**! Whether you're reporting a bug, proposing a new mini-game, or improving motion/Bluetooth controls, contributions are welcome.

Before participating, please read and follow our [Code of Conduct](CODE_OF_CONDUCT.md).

---

## How You Can Contribute

- **Report Bugs:** Open a GitHub Issue with your device type (Android/iOS/Windows/macOS), browser, and steps to reproduce the problem.
- **Suggest Features or Mini-Games:** Open an Issue describing the feature or game mechanic you have in mind before writing large changes.
- **Submit Code (Pull Requests):** Pick an open issue or roadmap item and follow the workflow below.

---

## Pull Request Workflow

1. **Fork the repository** and clone your fork locally.
2. **Create a new branch** for your feature or fix:
   ```bash
   git checkout -b feat/your-feature-name
   ```
3. **Keep changes focused:** One feature or bug fix per pull request makes code review fast and clean.
4. **Test on both PC and Mobile:**
   - Run `node server.js` and verify `https://localhost:3000` (PC screen) and `https://<YOUR-LAN-IP>:3000/controller` (phone browser).
   - Check that existing controls (gyro aiming, D-Pad, `A`/`B` hold/release, shake-to-reload, and multiplayer cursors) still work without console errors.
5. **Commit and push** your changes with clear commit messages, then open a Pull Request against `main` describing what you changed and how you tested it.

---

## Project Philosophy

- **Keep the relay protocol clean:** `server.js` acts as a lightweight input relay so future PC clients (such as Godot) or native mobile apps can speak the same WebSocket events without breaking the web version.
- **Alpha Notice:** Phoniii is currently in active **Alpha** development. Please check the repository license and open an issue first before working on major architectural changes.
