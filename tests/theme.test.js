import test from "node:test";
import assert from "node:assert/strict";
import { THEME } from "../js/theme.js";

test("the shared theme contains the exact nine celestial palette colors", () => {
  assert.deepEqual(Object.values(THEME), [
    "#101A35",
    "#17264A",
    "#D6AD62",
    "#A77B3D",
    "#71DFFF",
    "#8566CC",
    "#5835A5",
    "#D94D58",
    "#F0E1BF"
  ]);
});
