import { strict as assert } from "node:assert";
import { describe, it } from "node:test";

import { isLookupFailure, NO_ROWS } from "./lookup.ts";

void describe("isLookupFailure", () => {
  void it("is not a failure when the row is found", () => {
    assert.equal(isLookupFailure(null), false);
  });

  void it("is not a failure when no row matches: an unknown key (404)", () => {
    assert.equal(isLookupFailure({ code: NO_ROWS }), false);
  });

  void it("is a failure for any other error (5xx), so the clients' failover applies", () => {
    // a paused or unreachable project, a timeout, a PostgREST or Postgres error
    assert.equal(isLookupFailure({ code: "PGRST000" }), true);
    assert.equal(isLookupFailure({ code: "57014" }), true);
    assert.equal(isLookupFailure({ code: "" }), true);
    assert.equal(isLookupFailure({}), true);
  });
});
