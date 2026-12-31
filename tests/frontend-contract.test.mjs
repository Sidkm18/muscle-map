import test from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const repoRoot = path.resolve(__dirname, "..");

function readRepoFile(relativePath) {
  return fs.readFileSync(path.join(repoRoot, relativePath), "utf8");
}

test("site runtime exposes server-session helpers instead of localStorage auth flags", () => {
  const runtime = readRepoFile("frontend/js/site-runtime.js");
  const shell = readRepoFile("frontend/js/site.js");

  assert.match(runtime, /getSession\s*:/);
  assert.match(runtime, /refreshSession\s*:/);
  assert.match(runtime, /setSession\s*:/);
  assert.match(runtime, /clearSession\s*:/);
  assert.doesNotMatch(shell, /localStorage\.getItem\(['"]isLoggedIn['"]\)/);
});

test("exercise and pricing pages are wired to backend APIs", () => {
  const exercises = readRepoFile("frontend/js/exercises.js");
  const pricing = readRepoFile("frontend/js/pricing.js");

  assert.match(exercises, /requestJson\(['"]exercises['"]/);
  assert.match(pricing, /requestJson\(['"]pricing['"]/);
  assert.match(pricing, /requestJson\(['"]subscribe['"]/);
});

test("connect and onboarding flows avoid legacy auth and storage traps", () => {
  const connect = readRepoFile("frontend/js/connect.js");
  const onboarding = readRepoFile("frontend/js/onboarding.js");
  const onboardingPage = readRepoFile("frontend/pages/onboarding.html");
  const profilePage = readRepoFile("frontend/pages/profile.html");
  const profileEditPage = readRepoFile("frontend/pages/profile-edit.html");

  assert.doesNotMatch(connect, /requestJson\(['"]profile['"]/);
  assert.doesNotMatch(onboarding, /userOnboardingData/);
  assert.match(onboarding, /requestSubmit\(\)/);
  assert.match(onboardingPage, /accept="image\/png,image\/jpeg,image\/webp,image\/gif,image\/svg\+xml"/);
  assert.match(profilePage, /accept="image\/png,image\/jpeg,image\/webp,image\/gif,image\/svg\+xml"/);
  assert.match(profileEditPage, /accept="image\/png,image\/jpeg,image\/webp,image\/gif,image\/svg\+xml"/);
});

test("connect page defers auth gating to the shared session runtime", () => {
  const connectPage = readRepoFile("frontend/pages/connect.html");
  const connectScript = readRepoFile("frontend/js/connect.js");

  assert.match(connectScript, /getSession/);
  assert.doesNotMatch(connectPage, /localStorage\.getItem\(['"]isLoggedIn['"]\)/);
});

test("login flow includes integrated remember-me support", () => {
  const loginPage = readRepoFile("frontend/pages/login.html");
  const loginScript = readRepoFile("frontend/js/login.js");

  assert.match(loginPage, /remember/i);
  assert.match(loginScript, /remember_me/);
});

test("each visitor page has a distinct title and shares the MuscleMap icon", () => {
  const pages = fs.readdirSync(path.join(repoRoot, "frontend/pages")).filter(file => file.endsWith(".html"));
  const titles = new Set();
  for (const file of ["index.html", ...pages.map(file => "pages/" + file)]) {
    const html = readRepoFile("frontend/" + file);
    const title = html.match(/<title>(MuscleMap · [^<]+)<\/title>/)?.[1];
    assert.ok(title && !titles.has(title), file);
    titles.add(title);
    assert.match(html, /rel="icon"[^>]*assets\/mark\.svg"/, file);
  }
});

test("the static demo needs no API and honors explicit backend configuration", async () => {
  const script = readRepoFile("frontend/js/site-runtime.js");
  const calls = [];
  function runtime(hostname, pathname, apiBase) {
    const location = { hostname, pathname };
    const window = { location, MUSCLEMAP_API_BASE: apiBase };
    const document = { body: { dataset: {} } };
    vm.runInNewContext(script, { window, location, document, fetch: url => calls.push(url) });
    return window.MuscleMap;
  }
  const demo = runtime("muscle-map-beta.vercel.app", "/pages/profile.html");
  assert.equal(demo.preview, true);
  assert.equal((await demo.refreshSession()).authenticated, false);
  await assert.rejects(demo.requestJson("subscribe", { method: "POST" }), /unavailable/);
  assert.deepEqual(calls, []);
  assert.equal(runtime("localhost", "/").preview, true);
  assert.equal(runtime("localhost", "/frontend/").preview, false);
  assert.equal(runtime("localhost", "/", "/api").preview, false);
});
