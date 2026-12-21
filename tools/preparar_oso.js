/* Prepara los sprites del día 21 sin modificar los originales.
   Uso desde la raíz del proyecto: node tools/preparar_oso.js
   Pillow se instala con: python -m pip install Pillow */
const { spawnSync } = require("node:child_process");
const path = require("node:path");
const raiz = path.resolve(__dirname, "..");
const python = process.env.PYTHON || "python";
const resultado = spawnSync(python, [path.join(__dirname, "preparar_oso.py")], {
  cwd: raiz, stdio: "inherit"
});
if (resultado.error) {
  console.error("No se pudo ejecutar Python. Instálalo o define la variable PYTHON con su ruta.");
  process.exit(1);
}
process.exit(resultado.status ?? 1);
