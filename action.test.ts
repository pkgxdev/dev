import { assertEquals } from "jsr:@std/assert@^1";

// dump.ts indents only the first variable after `set -a`
Deno.test("action.js keeps the first variable's name intact", async () => {
  const dir = await Deno.makeTempDir();
  const env = `${dir}/env`;
  await Deno.writeTextFile(
    `${dir}/dev.sh`,
    `\n  eval "_pkgx_dev_try_bye() { :; }"\n\n  set -a\n  FIRST=/a\nSECOND="/b"\n  set +a\n`,
  );
  const { success } = await new Deno.Command("node", {
    args: [new URL("action.js", import.meta.url).pathname, `${dir}/dev.sh`],
    env: { GITHUB_ENV: env, GITHUB_PATH: `${dir}/path` },
  }).output();

  assertEquals(success, true);
  assertEquals(await Deno.readTextFile(env), "FIRST=/a\nSECOND=/b\n");
  await Deno.remove(dir, { recursive: true });
});
