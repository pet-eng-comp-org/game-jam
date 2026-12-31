// O carimbo de versao (<meta name="versao">) precisa continuar disponivel no
// estagio runner, nao so no builder: apos 5 min a revalidacao ISR reexecuta o
// layout no container e volta para "desconhecida" se COMMIT nao estiver la.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

test("Dockerfile repassa ARG COMMIT e ENV COMMIT para o estagio runner", () => {
  const dockerfile = readFileSync(new URL("../Dockerfile", import.meta.url), "utf8");
  const partes = dockerfile.split(/^FROM\s+.*\s+AS\s+runner\b/m);
  assert.equal(partes.length, 2, "estagio runner nao encontrado no Dockerfile");
  const runner = partes[1];
  assert.match(runner, /^\s*ARG\s+COMMIT\b/m);
  assert.match(runner, /^\s*ENV\s+COMMIT=\$\{COMMIT\}\s*$/m);
});
