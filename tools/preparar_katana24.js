// Lanzador Node para la preparación Pillow, ya disponible en el proyecto.
// Ejecuta desde la raíz: node tools/preparar_katana24.js
const { spawnSync } = require("node:child_process");

const result = spawnSync("python", ["tools/preparar_katana24.py"], { stdio: "inherit" });
if (result.error) {
  console.error("No pude iniciar Python. Comprueba que el comando `python` esté en PATH.");
  process.exit(1);
}
process.exit(result.status ?? 1);
