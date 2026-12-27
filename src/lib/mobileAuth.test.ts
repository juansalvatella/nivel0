import assert from "node:assert/strict";
import { after, before, describe, it } from "node:test";

process.env.AUTH_SECRET = "test-secret-for-nivel0-auth";

let auth: typeof import("./mobileAuth");

before(async () => {
  auth = await import("./mobileAuth");
});

after(() => {
  delete process.env.ALLOWED_EMAILS;
  delete process.env.GOOGLE_IOS_CLIENT_ID;
});

describe("allow-list", () => {
  it("fails closed when ALLOWED_EMAILS is unset", async () => {
    delete process.env.ALLOWED_EMAILS;
    await assert.rejects(() => auth.loginWithApple({ identityToken: "a.b.c" }), /no está configurado/);
  });

  it("reads the configured emails", () => {
    process.env.ALLOWED_EMAILS = "owner@example.com, other@example.com";
    assert.equal(auth.allowedEmails().has("owner@example.com"), true);
    assert.equal(auth.allowedEmails().has("nobody@example.com"), false);
  });
});

describe("google config", () => {
  it("hides Google when the client id is missing", () => {
    delete process.env.GOOGLE_IOS_CLIENT_ID;
    assert.equal(auth.googleSignInEnabled(), false);
  });

  it("enables Google when the client id is set", () => {
    process.env.GOOGLE_IOS_CLIENT_ID = "example.apps.googleusercontent.com";
    assert.equal(auth.googleSignInEnabled(), true);
  });
});

describe("app sessions", () => {
  it("signs and verifies a session for an allowed email", async () => {
    process.env.ALLOWED_EMAILS = "owner@example.com";
    const token = await auth.signAppSession({ email: "owner@example.com", name: "Owner", provider: "apple" });
    const user = await auth.verifyAppSession(token);
    assert.deepEqual(user, { email: "owner@example.com", name: "Owner", provider: "apple" });
  });

  it("rejects a tampered session", async () => {
    process.env.ALLOWED_EMAILS = "owner@example.com";
    const token = await auth.signAppSession({ email: "owner@example.com", name: "Owner", provider: "google" });
    const parts = token.split(".");
    parts[2] = `${parts[2].slice(0, -2)}aa`;
    assert.equal(await auth.verifyAppSession(parts.join(".")), null);
  });

  it("rejects a session whose email left the allow-list", async () => {
    process.env.ALLOWED_EMAILS = "owner@example.com";
    const token = await auth.signAppSession({ email: "owner@example.com", name: "Owner", provider: "apple" });
    process.env.ALLOWED_EMAILS = "other@example.com";
    assert.equal(await auth.verifyAppSession(token), null);
  });
});
