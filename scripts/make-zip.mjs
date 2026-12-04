// Arma ../TWSU-hostinger.zip para subir a Hostinger: el código que sigue Git, sin claves,
// node_modules, .next ni los originales pesados de los globos. Uso: npm run zip
import { execFileSync } from "node:child_process";
import { existsSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const out = resolve("..", "TWSU-hostinger.zip");
const EXCLUDE = [/^scripts\/data\/globes-source(-v2)?\//, /^public\/atlas\/globes\/.*\.png$/, /^\.env(?!\.example$)/];

const files = execFileSync("git", ["ls-files", "-co", "--exclude-standard"], { encoding: "utf8" })
  .split("\n")
  .filter((file) => file && existsSync(file) && !EXCLUDE.some((rule) => rule.test(file)));
if (existsSync("next-env.d.ts")) files.push("next-env.d.ts");

const list = join(tmpdir(), "twsu-zip-list.txt");
writeFileSync(list, [...new Set(files)].join("\n"));
// Se arma aparte y solo reemplaza al zip anterior si salió bien.
const temp = "../TWSU-hostinger.tmp.zip";
if (existsSync(temp)) rmSync(temp);
// `tar -a` crea un zip con rutas con "/", que es lo que espera Linux. En Windows se usa el tar del sistema
// (el de Git Bash no entiende rutas con la unidad, como c:).
const tar = process.platform === "win32" ? "C:/Windows/System32/tar.exe" : "tar";
execFileSync(tar, ["-a", "-c", "-f", temp, "-T", list], { stdio: "inherit" });
if (existsSync(out)) rmSync(out);
renameSync(temp, out);
console.log(`${out}: ${new Set(files).size} archivos`);
