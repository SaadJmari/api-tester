import test from "node:test";
import assert from "node:assert/strict";
import { parseSaveRequestInput } from "../src/lib/request-validation.ts";

test("accepts and normalizes a valid saved request", () => {
  assert.deepEqual(parseSaveRequestInput({
    name: "  Fetch profile  ",
    method: "get",
    url: "https://api.example.com/profile",
    headers: { Accept: "application/json" },
  }), {
    name: "  Fetch profile  ",
    method: "GET",
    url: "https://api.example.com/profile",
    headers: { Accept: "application/json" },
    body: undefined,
  });
});

test("rejects malformed saved request fields", () => {
  const valid = { name: "Get profile", method: "GET", url: "https://api.example.com/profile" };
  assert.equal(parseSaveRequestInput(null), null);
  assert.equal(parseSaveRequestInput({ ...valid, name: " " }), null);
  assert.equal(parseSaveRequestInput({ ...valid, method: "TRACE" }), null);
  assert.equal(parseSaveRequestInput({ ...valid, url: " " }), null);
  assert.equal(parseSaveRequestInput({ ...valid, headers: { Accept: 3 } }), null);
  assert.equal(parseSaveRequestInput({ ...valid, body: { invalid: true } }), null);
});
