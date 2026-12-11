import assert from "node:assert/strict";
import { test } from "node:test";
import { sync } from "./sync.mjs";

const block = content => "<!-- BEGIN PI PROJECTS -->\n" + content + "\n<!-- END PI PROJECTS -->";
test("sync preserves surrounding profile and is idempotent", () => {
  const profile = "intro\n" + block("old") + "\nfooter";
  const catalog = "catalog\n" + block("new") + "\nresources";
  const updated = sync(profile, catalog);
  assert.equal(updated, "intro\n" + block("new") + "\nfooter");
  assert.equal(sync(updated,catalog), updated);
});
test("reject missing, duplicated, reversed and empty markers", () => {
  for (const bad of ["no markers", block(""), block("a")+block("b"), "<!-- END PI PROJECTS --><!-- BEGIN PI PROJECTS -->"]) {
    assert.throws(()=>sync(block("old"),bad));
    assert.throws(()=>sync(bad,block("new")));
  }
});
