List project:

Phase 2: Pro Controller Feel & Bluetooth Connection

Step 5 - Pointer Smoothing (Lerp / Low-Pass Filter): Make the cursor glide smoothly on screen without hand-tremble jitter. []

Step 6 - Hold vs. Tap (touchstart / touchend): Detect holding down buttons vs. releasing them. []

Step 7 - Virtual Thumbstick / D-Pad on the Phone: Add movement controls alongside the motion pointer. []

Step 8 - Bluetooth Connection Mode (Zero-Wi-Fi / Offline Play): We will support Bluetooth in two ways (and knowing the difference is a huge interview flex):

 8.a Bluetooth PAN (Personal Area Network / Direct Bluetooth IP): Let the phone and PC pair over Bluetooth directly so server.js detects the PC's Bluetooth Network Adapter IP alongside   its Wi-Fi IP-letting Socket.io stream motion data purely over Bluetooth with zero router needed! []
 
 8.bWeb Bluetooth API (navigator.bluetooth) + BLE: Using Chrome's built-in Web Bluetooth API on screen.html (navigator.bluetooth.requestDevice()) so the PC browser can pair directly with a Bluetooth Low Energy (BLE) controller (or your downloadable phone app acting as a BLE GATT controller). []
