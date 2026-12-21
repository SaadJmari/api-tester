import test from "node:test";
import assert from "node:assert/strict";
import { isAllowedHttpUrl, isPrivateAddress } from "../src/lib/proxy-validation.ts";

test("allows absolute public HTTP and HTTPS URLs", () => {
  assert.equal(isAllowedHttpUrl("https://api.example.com/v1/items"), true);
});

test("rejects non-HTTP, malformed, local, and credential-bearing URLs", () => {
  assert.equal(isAllowedHttpUrl("file:///etc/passwd"), false);
  assert.equal(isAllowedHttpUrl("not a URL"), false);
  assert.equal(isAllowedHttpUrl("http://localhost:3000"), false);
  assert.equal(isAllowedHttpUrl("http://service.local/path"), false);
  assert.equal(isAllowedHttpUrl("https://user:secret@example.com"), false);
});

test("blocks common private and special-use IP ranges", () => {
  for (const address of ["0.0.0.0", "10.1.2.3", "127.0.0.1", "169.254.1.2", "172.20.0.5", "192.168.1.1", "100.64.0.1", "224.0.0.1", "::1", "fc00::1", "fe80::1", "ff02::1"]) {
    assert.equal(isPrivateAddress(address), true, `${address} should be blocked`);
  }
});

test("does not block ordinary public IP addresses", () => {
  assert.equal(isPrivateAddress("8.8.8.8"), false);
  assert.equal(isPrivateAddress("2606:4700:4700::1111"), false);
});
