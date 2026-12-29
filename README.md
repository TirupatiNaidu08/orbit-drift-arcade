# Driftline Star Chains

A lightweight, responsive arcade game for the browser. Collect gold stars while steering around violet obstacles. The pace increases as your run progresses.

## Play locally

Open `index.html` in a modern browser. No installation or account is needed.

- Move with arrow keys or WASD.
- On touch screens, hold the directional buttons.
- Select Pause to pause and Resume to continue.
- Each star earns 100 points times your chain multiplier. Collect another star within 3 seconds to increase the multiplier, up to ×5. A collision breaks the chain. You have three lives.

Your best score is stored locally when browser storage is available.

## Development

The game uses plain HTML, CSS and JavaScript. `engine.js` contains the deterministic game rules. `game.js` handles drawing and input.

Run the automated engine tests with Node.js 18 or newer.

```sh
node --test engine.test.js
```

## Contributing

Issues and improvements are welcome. Add tests for changes to the game rules.

## License

MIT. See [LICENSE](LICENSE).

