import { readFileSync } from "node:fs";

const raw = readFileSync(0, "utf8");
let data = raw;
try {
  data = JSON.stringify(JSON.parse(raw));
} catch {
  data = raw;
}
if (/"\.env"|\/\.env|\\\.env|\.env\.|id_rsa|PRIVATE KEY/.test(data)) {
  console.error("Refusing a write that looks like a secret.");
  process.exit(2);
}
process.exit(0);
