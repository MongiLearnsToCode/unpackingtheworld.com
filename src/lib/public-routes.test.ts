import assert from "node:assert/strict";
import { test } from "node:test";
import { entryFormat, legacyDocument } from "./public-routes.ts";
import { isLandingRoute } from "./route.ts";
test("landing questions never switch to the app and format entries never render landing", () => {
  assert.equal(isLandingRoute("/", "#questions"), true);
  assert.equal(isLandingRoute("/", "#format=jwt"), false);
  assert.equal(entryFormat("#format=jwt"), "jwt");
  assert.equal(entryFormat("#format=unsupported"), null);
  assert.equal(entryFormat("#d=private-data"), null);
});
test("only known legacy policy fragments redirect; sensitive fragment routes are retained", () => {
  assert.equal(legacyDocument("#privacy"), "/privacy");
  assert.equal(legacyDocument("#faq"), "/#questions");
  for (const hash of ["#review=private", "#d=private", "#redeem", "#pro"]) assert.equal(legacyDocument(hash), null);
});
