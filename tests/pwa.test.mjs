import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const root = new URL("../", import.meta.url);

test("manifest is valid and references an existing icon", async () => {
  const manifest = JSON.parse(await readFile(new URL("public/manifest.json", root), "utf8"));

  assert.equal(manifest.name, "ApplyFlow");
  assert.equal(manifest.start_url, "/dashboard");
  assert.equal(manifest.display, "standalone");
  assert.ok(manifest.icons.length > 0);

  for (const icon of manifest.icons) {
    assert.ok(icon.src.startsWith("/"));
    await readFile(new URL(`public${icon.src}`, root));
  }
});

test("service worker uses a cache and handles offline navigation", async () => {
  const source = await readFile(new URL("public/sw.js", root), "utf8");

  assert.match(source, /CACHE_NAME\s*=\s*"applyflow-/);
  assert.match(source, /request\.mode\s*===\s*"navigate"/);
  assert.match(source, /caches\.open/);
  assert.match(source, /self\.addEventListener\("fetch"/);
});

test("layout connects the offline indicator and service worker", async () => {
  const layout = await readFile(new URL("src/app/layout.tsx", root), "utf8");
  const registration = await readFile(new URL("src/components/ServiceWorkerRegister.tsx", root), "utf8");

  assert.match(layout, /OfflineIndicator/);
  assert.match(layout, /ServiceWorkerRegister/);
  assert.match(registration, /\.register\("\/sw\.js"\)/);
});

test("service worker is registered only in production builds", async () => {
  const registration = await readFile(new URL("src/components/ServiceWorkerRegister.tsx", root), "utf8");

  const guard = registration.search(/process\.env\.NODE_ENV !== "production"/);
  const register = registration.search(/\.register\("\/sw\.js"\)/);

  assert.ok(guard !== -1, "missing production guard");
  assert.ok(guard < register, "guard must come before registration");
  assert.match(registration, /\.unregister\(\)/);
});

test("root page redirects to the dashboard on the server without loading the 3D scene", async () => {
  const page = await readFile(new URL("src/app/page.tsx", root), "utf8");

  assert.match(page, /redirect\("\/dashboard"\)/);
  assert.doesNotMatch(page, /"use client"/);
  assert.doesNotMatch(page, /components\/3d/);
});

test("the app uses its own public/sw.js and no service worker generator", async () => {
  const pkg = JSON.parse(await readFile(new URL("package.json", root), "utf8"));
  const deps = { ...pkg.dependencies, ...pkg.devDependencies };

  assert.equal(deps["next-pwa"], undefined);
  assert.equal(deps["@ducanh2912/next-pwa"], undefined);
});
