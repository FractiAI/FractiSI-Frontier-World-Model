# Vibelandia player modules

[player/main.js](player/main.js) fetches the game files and calls [runtime/boot.js](runtime/boot.js). Each tick, input feeds [sim/step.js](sim/step.js), which applies world and battle rules. Rendering, menus and sound present the resulting state and events.
