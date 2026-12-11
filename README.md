# Graduation Cap · Phone Controller

A local Python-to-USB bridge for Jason’s 24×24 UNO R4 WiFi / Arduino Due cap. It serves a phone interface for 31 automatic animations, touch drawing, pond ripples, five playable games, tilt-controlled sand, a multi-touch plasma globe, camera rasterization and a tilt-controlled ball labyrinth.

**Phone → bridge on the computer → USB → UNO R4 WiFi.** Keep the computer awake and the bridge running.

## Updating to this release

Upload `firmware/gradCap2026/gradCap2026.ino` again, replace the bridge folder, restart the bridge, and open its new full Phone link. This release uses **CAP/7** and requires the included firmware. Older firmware is rejected with an update message.

Manual Pac-Man control has been removed. The automatic Pac-Man animation remains in both playlists. All display and input coordinates now follow the frame already used by Platformer, Underwater and drawing. Extra turns in touch input and camera frames were removed. Drawing’s pixel output is unchanged.

## 1. Upload to UNO R4 WiFi

1. In Arduino IDE Boards Manager, install **Arduino UNO R4 Boards 1.6.0** (package `arduino:renesas_uno`).
2. In Library Manager, install **Adafruit NeoPixel 1.12.5** and **FastLED 3.10.10**, the version verified for this port. The previous FastLED 3.7.5 instructions are superseded for R4.
3. Open `firmware/gradCap2026/gradCap2026.ino` and select **Arduino UNO R4 WiFi**, plus its USB serial port.
4. Connect the board's **USB-C connector using a data cable**, then upload. Close Serial Monitor/Plotter before starting the bridge. Stop the bridge or disconnect its USB session before another upload.
5. Keep the three LED data connections on **D2, D3, D4** and the common ground. Keep the existing external regulated 5 V LED supply; do not route the full panel load through an I/O pin or the board's 3.3 V output.

All 31 animations, interactives, colors, orientation and CAP/7 commands are retained. Default brightness is 6 and the software LED-emitter budget remains 500 mA. The R4's built-in 12×8 matrix is not used. The default boot playlist remains Demo; set `CAP_BOOT_CEREMONY` to `1` near the top of the sketch before uploading to start Ceremony from a power bank. It never waits for a USB host.

This port uses `Serial` for R4 USB CDC, not `Serial1` and not the ESP32's internal connection. Wi-Fi is not enabled by this release: the existing secure phone link still runs through the computer bridge. See `firmware/UNO_R4_WIFI.md` for build results, wiring and reproducible commands.

**Due compatibility:** The same sketch retains the Due Programming-port configuration with `Serial`. To use the Due Native port, override `CAP_SERIAL` as `SerialUSB`. Select the corresponding Due board in Arduino IDE; the verified build in this release is for UNO R4 WiFi.

## 2. Start the bridge

Install Python 3.10 or newer from python.org. The first run needs internet to install the pinned pySerial dependency.

### Local Wi-Fi controls

On Windows, double-click **start-windows.bat**. On macOS/Linux, run:

```sh
sh start-macos-linux.sh
```

The bridge prints a Computer link and Phone links. Open the Computer link, choose the cap’s USB port and click Connect cap. On your iPhone, open the full Phone link on the same Wi-Fi. A link includes a private session key after `#key=`. Use the computer’s Wi-Fi address, not `localhost` or `127.0.0.1`, on the phone.

### Secure iPhone link for tilt and camera

Camera access and iPhone motion permission require a secure HTTPS page. The local HTTP page still supports drawing, games, plasma, ripples and manual sand gravity.

1. Install **cloudflared** using [Cloudflare’s official installation instructions](https://developers.cloudflare.com/tunnel/downloads/).
2. Windows: double-click **start-secure-windows.bat**. macOS/Linux: run `sh start-macos-linux.sh --tunnel`.
3. Wait for **SECURE PHONE: https://…trycloudflare.com/#key=…** in the terminal. Open that complete link in Safari.
4. Connect the cap from this page or from the local computer page. Allow Camera or Motion & Orientation when you press their buttons.

The optional tunnel exposes this running bridge through a temporary HTTPS address. Anyone you give the full pairing link can control the cap. HTTP commands remain protected by the session key and origin checks. Camera raster pixels and control messages traverse the tunnel; the full camera video and microphone audio are not uploaded or recorded by this app. Stopping the bridge stops its tunnel. You need internet for the tunnel; ordinary local controls work on your Wi-Fi without it.

No tunnel is opened unless you explicitly use the secure launcher or `--tunnel`. A missing/failed cloudflared installation leaves the local bridge available and prints an error. A GitHub Pages page alone cannot run this USB bridge or replace the HTTPS tunnel.

### Manual launch

Windows PowerShell:

```powershell
py -3 -m venv .venv
.venv\Scripts\python.exe -m pip install -r requirements.txt
.venv\Scripts\python.exe bridge.py --tunnel
```

macOS/Linux:

```sh
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
.venv/bin/python bridge.py --tunnel
```

Omit `--tunnel` for local-only operation. Optional arguments: `--port 8766` if the default port is busy, or `--serial COM5` (use your actual serial device) to connect automatically.

## One orientation for the whole cap

Platformer, Underwater and the drawing canvas define the reference: x=0 is reference-left, y=0 is reference-top, and y=23 is reference-bottom. Every animation and interaction uses the same final hardware mapping. Plasma contacts, pond touches, video pixels and gravity vectors are supplied directly in this frame, without an extra 180-degree turn. Breakout’s older inverted row coordinates are normalized before display so its paddle stays at the reference bottom. Game controls use this common frame too. The drawing output you already tested is preserved.

## Sand

Click Start / reset sand. The board simulates 140 grains with collisions and piling against the matrix edges. Click Enable tilt on the HTTPS phone page and allow motion access. Tilt changes the gravity direction; Calibrate level sets your current angle as neutral. Invert tilt flips both axes if your phone/viewing position needs it. Portrait and landscape orientation are accounted for.

Manual gravity sliders work without sensor permission. Only the page that explicitly enables tilt or moves a gravity slider owns gravity control. Other open pages are observers and do not send a default force. Enabling tilt or moving a slider on another page transfers control; the previous owner stops sending when its token is rejected. If the phone stops sending gravity for two seconds, the grains settle toward screen-down. Reset sand restarts the grains. Tilt defaults to the iPhone’s beta/gamma orientation readings; alternate sources remain available. Both permission requests are initiated during your Enable tilt tap, before any network request. Open the HTTPS link directly in Safari, allow Motion & Orientation, then tip the phone. Flat, neutral input can produce zero in-plane gravity; calibrate only when you want the current holding angle to be neutral.

Use **Invert tilt** if your viewing orientation needs both axes reversed. Manual slider directions refresh continuously rather than expiring after two seconds. The visitor page shows brief action/status messages instead of raw orientation, gravity, and permission diagnostics.

## Plasma globe

Start plasma, then hold up to five fingers on its touch surface. The Due draws branching tendrils from the center to your contact positions and links adjacent contacts together. Releasing fingers removes those targets. With no fingers, ambient tendrils rotate around the globe. Lost touch feeds expire after 1.5 seconds so contacts do not remain stuck.

## Live video rasterization

Open the HTTPS link, click Start camera and allow the camera. The app uses the rear camera where available, crops a central square, downsamples it to 24×24 RGB and sends those pixels to the cap. Mirror is optional. A tiny raster preview sits alongside the local camera preview.

Default target is **2 frames per second**; the selector allows 1–3. Actual rate depends on USB transfer and network latency. This is a small lo-fi live raster, not full-rate video. Only one frame is sent at a time, so old frames do not build up. Only one phone owns the camera stream at a time.

The raster preview includes the active filters. Choose **Natural**, **Low light**, **Bright / high contrast**, **Grayscale**, **Silhouette**, or **Edges**. Auto exposure estimates useful dark/light bounds per frame. Brightness, contrast and gamma sliders let you tune difficult lighting; lower gamma lifts shadows. Presets reset those sliders to useful defaults, and all filtering runs on the phone before the RGB raster is sent.

Stop camera releases the camera and turns that stream off. Selecting another cap mode or hiding the page also stops the local camera. The bridge turns stale VIDEO mode off after six seconds without frames. No microphone is requested and no video is recorded.

## Tilt labyrinth

Tap **Play labyrinth**, allow motion access, and tilt the phone to roll the white single-pixel ball through blue walls into the pulsing 2×2 green goal. The phone preview matches the cap. A green success flash and “Level complete” message mark a win; after 1.5 seconds a newly generated maze appears. Every maze is connected, and the goal is placed far along the route from the start. There are no lives or time limits.

Hold the phone comfortably when starting. **Set phone level** adjusts the neutral position. **Stop game** ends the session. Keep Safari visible while playing; hiding the page stops the game. The current screen orientation is respected. Tilt speed is damped and wall collisions prevent passing through walls.

The game runs its physics on the controlling phone and sends 24×24 RGB frames through the existing CAP/7 VIDEO transport, with one frame in flight at a time; refresh rate depends on USB/network latency. It does not request or use the camera. Live camera and labyrinth share an exclusive stream; stop one before starting the other. Other pages can select animations, which ends the local maze session. A stale stream turns off after six seconds. Existing CAP/7 firmware works without another upload.

For user testing, ask the participant to start the game and reach the green goal without coaching. Observe whether the ball/goal colors, tilt direction, level button, and success transition are understood.

## Touch pond and drawing

- **Start touch pond:** tap/drag to create up to eight overlapping blue-green rings. The preview and actual LED origin both use the drawing/platformer reference frame. The ordinary Pond Ripples animation in the playlists stays automatic.
- **Draw on your cap:** draw on the 24×24 canvas, choose a color, or erase. Click Show drawing to enter drawing mode. With Live checked, new strokes update the cap. Drawings save locally in that browser when a stroke finishes. If a transfer fails, Show drawing resends the full canvas.

### Turn a drawing into tilt particles

Draw colored pixels with some black/empty space, then tap **Turn drawing into tilt particles**. The phone requests sensor permission during that tap, sends the latest full drawing, and converts each colored pixel into a moving grain on the Due. Colors are retained, particles collide/pile, and black or erased pixels are empty. A completely filled canvas has no room to flow.

The same tilt, calibration, inversion and manual gravity controls work for sand and drawing particles. If motion permission is unavailable, the drawing can still become particles using the manual sliders; the page explains how to enable tilt. **Show drawing on cap** restores the original saved sketch. **Clear** exits particle mode and clears the drawing.

Preview feedback is immediate. A confirmation message means the Due acknowledged the request; its next frame displays the result.

## Playable games and playlists

Choose games under Your turn for manual control. The corresponding animation buttons still run their automatic versions.

- Pong: slider controls the red paddle against the blue computer paddle in the common cap frame.
- Breakout: slider controls the bottom paddle in the common cap frame.
- Snake: arrows/swipes use the common cap frame.
- Platformer: automatic runner with a manual Jump button.
- Space Invaders: ship slider and Fire button; automatic aiming/dodging/firing are disabled in manual mode.

Pac-Man is automatic only. Spiral and Fractal are separate entries in the 25-animation playlist. Demo plays each for 20 seconds. Ceremony shuffles without repeats until every animation has played, for three minutes each except the four-minute loading scene. LEDs off stops the active mode while keeping USB control available.

## Connection recovery

The connection section keeps Bridge link or pairing key, Update and Retry available after errors. Paste the fresh full link after restarting the bridge. A bare key updates the current bridge; a full HTTP or HTTPS link navigates to that bridge.

| Symptom | Check |
| --- | --- |
| No serial ports | Data cable, USB reconnection, correct port in Arduino IDE, refresh port list. |
| Port cannot open | Close Serial Monitor/Plotter and other apps using it. Check serial-device permissions on Linux. |
| Cap does not acknowledge | Upload the included CAP/7 firmware and match Programming vs Native USB. |
| Phone cannot open local link | Same Wi-Fi, actual Wi-Fi IPv4 address, private-network firewall permission for Python, no guest-network client isolation/VPN conflict. |
| Camera/tilt unavailable | Use SECURE PHONE HTTPS link in Safari; allow the website’s camera/motion permission. Sliders remain available for sand. |
| Secure link never appears | Install cloudflared, check internet, and use the secure launcher or --tunnel. The computer window must stay open. |
| Pattern/JSON error | Open the running bridge’s printed link, not index.html as a local file or a GitHub Pages copy. Update with its fresh full link. |
| Claimed player not yours | Join the other open seat or wait for the inactive seat to expire. Use separate phones/browser identities for two players. |

## GitHub and development

This folder can be uploaded as a repository. `.gitignore` excludes virtual environments and Python caches. Session pairing keys are generated at runtime; no fixed credentials are included. The computer still runs bridge.py after you move the source to GitHub.

Useful files: `bridge.py` (HTTP/serial), `experiences.py` (HTTPS tunnel), `web/` (no build step), `firmware/gradCap2026/gradCap2026.ino` (full sketch), and `tests/`.

```sh
python3 -m unittest discover -s tests -p 'test_*.py' -v
node --check web/app.js
node --check web/effects.js
node tests/ui_recovery.cjs
node tests/maze.cjs
g++ -std=c++11 -O1 -g -Wall -Wextra -fsanitize=address,undefined -fno-omit-frame-pointer -I tests tests/firmware_control.cpp -o /tmp/cap-firmware-test
ASAN_OPTIONS=detect_leaks=0 /tmp/cap-firmware-test
```

Checks use simulated USB and host FastLED/serial stand-ins. They cover bridge routing, maze reachability/collisions/level progression, frame ownership, UI recovery and feature requests, drawing/coordinate bounds, grain conservation, plasma targets, and interruption of all playlist scenes. They do not verify physical USB/LED timing, an Arduino Due build/upload, actual Safari sensor/camera permission, or a real external HTTPS tunnel. Browser rendering is unverified because Chromium startup is blocked in this workspace.

## Protocol CAP/7

ASCII, newline-terminated at 115200 baud. Request IDs are positive decimal numbers up to nine digits. `ACK id message` confirms acceptance; `ERR id reason` rejects it. `STATE mode animationId` precedes status/transition acknowledgments. `PING id` replies `PONG CAP/7`; STATUS also reports current state.

- PLAY id animationId; MODE id DEMO or CEREMONY; OFF id.
- GAME id gameId (3, 6, 13, 14, 16); INPUT id P0..P23 / UP / DOWN / LEFT / RIGHT / JUMP / FIRE, as applicable.
- DRAW id; PIX id x,y,rrggbb; ROW id row,144HexCharacters; SHOW id; CLEAR id. VIDEO mode also accepts pixel/row/show commands. The bridge sends 24 rows and SHOW per video frame.
- TOUCH id; WAVE id x,y. WAVE uses the same logical frame as drawing, with no extra turn.
- SAND id; GRAV id x,y (each -100..100). GRAV also controls drawing-particle mode.
- MELT id converts the staged drawing to PARTICLES mode, preserving occupied pixels’ colors. HTTP `/api/draw/particles` stages the full drawing before MELT.
- PLASM id; BOLTS id x,y;x,y (up to five points), or BOLTS id - to release all touches.
- VIDEO id selects frame-driven video mode. HTTP owner checks apply to camera requests.

Sand, plasma, video and labyrinth are interactive modes, not extra automatic playlist entries. There remain 31 animations.

### Gravity control ownership and diagnosis

`POST /api/tilt/claim` with a browser identity and `kind` (`sensor` or `manual`) transfers gravity control to that page and returns an owner token. Each `/api/sand/gravity` call includes that token. An old token, missing token or expired lease is rejected; merely viewing a page never changes gravity. Active control renews its eight-second lease. The firmware still falls back to reference-down if updates stop for two seconds.

The firmware emits `GRAVITY x y` before each gravity acknowledgment and in particle-mode status. The bridge exposes `device_gravity` and controller kind in status, letting you distinguish permission granted, sensor samples arriving, commands acknowledged, and force actually applied. The sand simulation now weights both axes, so a small sideways force can move a pile even when downward force is larger.


If the secure phone page reports an unrecognized address, close the old bridge window, restart `start-secure-windows.bat`, and use the newly printed complete SECURE PHONE link. Quick-tunnel links change after restarting. This version pins cloudflared's local Host header and accepts the registered HTTPS address with or without its default :443 port. Pairing keys remain required for commands.


### Sand tilt control

Start / reset sand requests phone access and enables tilt in one tap. The default source is Orientation angles, using beta/gamma directly. Moving a manual slider takes over; tap Enable tilt / take control to return to phone input. Sensor listeners attach before permission is requested and stay available across scene changes. The orientation handler preserves the browser screen-angle property.


### Visitor flow and joystick

Sections progress from connection, animation selection and playlists, to pond ripples, sand, drawing, plasma, retro games, labyrinth, and camera. The game joystick supports drag steering for Snake and horizontal paddle/ship placement for Pong, Breakout, and Space Invaders. Release or cancellation recenters the joystick; Snake retains its last direction. Arrow keys are also supported when the joystick is focused. Paddle sliders remain as an alternative, and Jump/Fire remain separate buttons.

Labyrinth now generates an 8×8 cell maze with two-pixel passages and one-pixel internal walls across the 24×24 display. The display edges serve as the outer boundary at the final row and column. The ball occupies one LED. Increased acceleration and damping give faster starts and quicker reversals; collision substeps still prevent wall tunneling. The phone preview refreshes with physics while display frames are sent without a queue.


### Compact visitor navigation

The controller now opens with connection status and three icon menus: **Animations** (scenes and playlists), **Games** (retro arcade and tilt labyrinth), and **Responsive animations** (ripples, sand, drawing, plasma and camera). Open a category, then a feature. Only one category and feature panel stay expanded at a time, reducing scrolling. Collapsing a panel preserves drawings and does not change cap playback.

**Connection settings** is collapsed by default, including after a connection error. Click its gear summary to reveal pairing, USB port controls and the connection test. Connection status and the current animation remain visible. The existing controls and firmware protocol are unchanged; this update needs only a bridge restart and a page refresh.

The dependency-free UI tests cover exclusive menus, settings remaining hidden after errors, preserved drawings and navigation without playback commands. `tests/navigation.cjs` is an optional Playwright mobile-layout test requiring Playwright and a Chromium installation; its rendered-browser checks were not run successfully in this workspace because the Chromium executable is missing.


### Live brightness

A brightness slider sits directly below the collapsed Connection settings. It affects every animation and interactive without restarting playback. It shows a percentage while sending the FastLED brightness range 0–255; 0 is dark and 255 is the maximum requested brightness. The existing 5 V / 500 mA FastLED power budget is retained, so the applied output can be lower when many LEDs are lit. Startup remains brightness 6 (approximately 2%); this setting is not saved across power cycles.

**This feature requires uploading the updated `firmware/gradCap2026/gradCap2026.ino` once**, then restarting the bridge. The additive `BRIGHT` command keeps CAP/7 compatibility. Older firmware still runs the other controls; the slider stays disabled with an update message until the Due reports brightness. `BRIGHTNESS n` telemetry keeps connected phones synchronized with the actual setting.


### Expanded automatic scenes and responsive fireflies

The selector, sequential Demo, and shuffled Ceremony playlist now contain 31 scenes. The newer IDs are 25 Rainbow Lissajous, 26 Fireflies, 27 Roomba, 28 Bioluminescent Jellyfish, 29 Four Seasons, and 30 Sunset. The former janitor slot is replaced by Fireflies, preserving every other existing animation ID.

Fireflies has thirty-six yellow-green drifting lights: twenty-four one-pixel lights and twelve 2×2 lights. They glow at different phases. Under Responsive animations, start Fireflies and tap its canvas to scatter the lights away from your finger. This uses the same native scene with `SCAT x,y` commands; the phone preview follows actual `FLIES` position telemetry emitted by the Due. It does not require camera or motion permission and does not stream video frames.

The rounded 4×4 Roomba travels on a continuous heading, chooses a random inward heading at walls, and removes dust beneath it. A front marker indicates direction while a red status LED blinks. The enlarged jellyfish has seven long swaying tendrils, a pulsing 13–15 pixel-wide bell, nineteen continuous background bubble particles and five brighter foreground bubble particles, all single-pixel bubbles. The seasonal tree keeps its 48-second cycle and adds drifting clouds behind the canopy and an uneven ground ridge. Sunset gradually shifts orange/red to purple/blue over 90 seconds, followed by a soft 30-second dawn for its repeating loop.

Upload the included updated sketch, replace the bridge folder, and restart the launcher. Brightness, the 500 mA power budget, common cap orientation, and the existing interactive controls are retained. Host checks cover all 31 entries, interruption and timer rollover, full runs of the revised scenes, touch-command validation, and outward firefly scattering. Actual Arduino Due compilation and physical LED timing require hardware verification.


### Visual refinements

Firefly density is doubled to 36 in both automatic and touch-responsive modes; the bridge accepts the expanded position telemetry. Roomba motion now reaches each wall before turning and its rounded, bounded 4×4 cleaning footprint includes the bottom and right perimeter. Seasonal clouds drift four pixels lower. Sunset now uses broad three-pixel color bands with undulating heights and mixed warm/purple accents, retaining the gradual transition into night. Upload the updated sketch and restart the updated bridge for these changes.

Sunset includes a dark saguaro silhouette in the right foreground, with two upward arms at different heights, rooted in the existing ridge. Upload the updated sketch to see it.


### UNO R4 WiFi port verification

Built successfully for `arduino:renesas_uno:unor4wifi`, core 1.6.0 and FastLED 3.10.10: 108,944 / 262,144 bytes flash and 14,908 / 32,768 bytes static RAM, leaving 17,860 bytes for stack/heap. The compiler reports a 3,600-byte frame for the largest sketch function (fireworks); this is not a complete runtime high-water measurement. Host firmware checks and all bridge/controller checks also pass. Physical USB, LED timing, power-bank behavior and brightness still need a check on the user's board. This supersedes older notes saying only a host build was checked.


### R4 dark-panel output fix — current release

The user verified that the standalone Adafruit NeoPixel test lights the panel while the FastLED test does not. The R4 now uses **Adafruit NeoPixel** for all three physical outputs; FastLED is retained only for CRGB/HSV/palette animation math. Install **Adafruit NeoPixel 1.12.5** alongside FastLED 3.10.10 and upload the full sketch. The Due output path stays on FastLED. NEO_RGB transmission preserves the original firmware's byte order and red/green compensation.

The newer FastLED limiter can blank the strip when its fixed idle-current estimate exceeds the requested budget. The R4 therefore applies a separate conservative 20 mA-per-color-channel emitter estimate capped at 500 mA, then scales only outgoing copies. The pixel framebuffer is never dimmed in place. **LED IC idle current and board consumption are additional; this software estimate is not a guaranteed 500 mA total supply-current ceiling.** Keep the existing external LED supply and default brightness 6 for the first check.

Updated verified R4 build: **102,776 bytes flash (39%)**, **14,516 bytes static RAM (44%)**, **18,252 bytes remaining for stack/heap** before runtime allocations. NeoPixel also allocates three 576-byte buffers (1,728 bytes total) from the heap. Board core: 1.6.0. Tests include a dedicated R4 output-adapter test and the existing 31-scene/control checks. The new full sketch still needs physical validation, although its NeoPixel diagnostic output has been confirmed by the user.
