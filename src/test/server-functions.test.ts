import { readdirSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";

// V objavljeni različici klic ene strežniške funkcije iz druge odpove, v razvojni pa deluje.
it("strežniške funkcije ne uvažajo drugih strežniških funkcij", () => {
  const mapa = "src/lib/";
  for (const f of readdirSync(mapa).filter((x) => /\.(functions|server)\.ts$/.test(x))) {
    const uvozi = [...readFileSync(mapa + f, "utf8").matchAll(/import\s+(?!type)[^;]*?from\s+"([^"]+\.functions)"|import\("([^"]+\.functions)"\)/g)].map((m) => m[1] ?? m[2]);
    expect(uvozi, f).toEqual([]);
  }
});
