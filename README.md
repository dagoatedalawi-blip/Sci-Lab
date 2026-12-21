# ATLAS — Interactive Science Facility

A browser-based first-person 3D science facility prototype built with Three.js.

## Files
- `index.html` — application shell and Three.js import map
- `style.css` — responsive interface and touch controls
- `js/app.js` — scene setup, navigation and interaction
- `js/hands.js` — procedural gloved hand models
- `js/controls.js` — keyboard, mouse and touchscreen movement
- `js/laboratories.js` — atrium, exhibits and department interiors

## Run
This project is designed for GitHub Pages. Upload the entire folder structure to the repository root, preserving the `js` folder.

Three.js is loaded from jsDelivr, and Google Fonts are loaded online. An internet connection is required.

## Controls
### Keyboard and mouse
- WASD: move
- Mouse: look around when pointer-locked by the browser, or drag on touch
- Left click: interact with the highlighted object
- Hold right mouse button and move: steer the right virtual hand
- E: grab the highlighted object (release E to drop)

### Touchscreen
- Left joystick: move
- Right joystick: steer the hands
- GRAB: hold a nearby object
- USE: activate the highlighted exhibit

## Notes
This is a procedural 3D prototype. The hand meshes and exhibit models are generated in code rather than imported from external model files. The interaction system is a desktop/tablet simulation, not camera-based real-world hand tracking or a VR headset implementation.
