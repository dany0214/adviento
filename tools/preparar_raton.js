/* Prepara fotos/raton23 y fotos/teatro23 sin sobrescribir los originales. */
const { spawnSync } = require("node:child_process");
const path = require("node:path");
const r = spawnSync(process.env.PYTHON || "python",
  [path.join(__dirname, "preparar_raton.py")],
  { cwd: path.resolve(__dirname, ".."), stdio: "inherit" });
if (r.error) console.error("No se pudo ejecutar Python. Instálalo o configura PYTHON.");
process.exit(r.status ?? 1);
