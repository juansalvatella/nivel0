import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { ownerWrite } from "./owner";

process.env.AUTH_SECRET = "test-secret-for-nivel0-auth";
process.env.ALLOWED_EMAILS = "owner@example.com";

describe("owner writes", () => {
  it("rejects a browser write without a session", async () => {
    const request = new Request("http://nivel0.local/api/skills", {
      method: "POST",
      headers: { "sec-fetch-site": "same-origin" },
    });
    const denied = await ownerWrite(request);
    assert.equal(denied?.status, 401);
  });

  it("rejects a bearer write with an invalid token", async () => {
    const request = new Request("http://nivel0.local/api/skills", {
      method: "POST",
      headers: { authorization: "Bearer not-a-token" },
    });
    const denied = await ownerWrite(request);
    assert.equal(denied?.status, 401);
  });

  it("accepts a bearer write with a valid app session", async () => {
    const { signAppSession } = await import("./mobileAuth");
    const token = await signAppSession({ email: "owner@example.com", name: "Owner", provider: "apple" });
    const request = new Request("http://nivel0.local/api/skills", {
      method: "POST",
      headers: { authorization: `Bearer ${token}` },
    });
    assert.equal(await ownerWrite(request), null);
  });
});
