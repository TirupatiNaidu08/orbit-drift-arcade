# Driftline · Vector Run

A responsive browser arcade game with five timed sectors. Collect stars to build a timed score chain and use a short phase pulse to pass through obstacles.

## Play

Open `index.html` in a modern browser and select Start game.

- Choose WASD, arrow keys or IJKL in Keyboard layout.
- Left/right arrows or A/D move backward/forward across the field. On-screen buttons also support movement.
- Press Shift or select Surge to dash in your facing direction for 0.3 seconds. Surge recharges in 5 seconds.
- Each sector advances after 20 seconds. Level 5 continues indefinitely.
- Press Space or select Phase to phase for 0.45 seconds. The pulse recharges in 4 seconds.
- On a touchscreen, drag on the game field in the direction you want to move. Use the Phase button with another finger.
- Stars collected within 3 seconds increase the score multiplier up to ×5. A collision costs one shield and resets the chain.
- Best scores are stored in the browser when local storage is available.

## Development

The deterministic rules live in `engine.js`. Rendering and controls live in `game.js`.

Run tests with Node.js 18 or newer.

```sh
node --test engine.test.js
node --check game.js
```

GitHub Actions runs these checks on pushes and pull requests.

## Distribution

This repository contains the web game. An Android app bundle, device testing, Play Console registration and store review are required for Google Play distribution.

## Contributing

Report bugs through GitHub Issues. Add automated tests for changes to the game rules.

## License

MIT. See [LICENSE](LICENSE).

