import { assert, it } from "@effect/vitest";
import {
  WINDOWS_POLICY_GROUPS,
  WINDOWS_POLICY_LISTS,
  WINDOWS_POLICY_VALUES,
} from "@t3tools/shared/managedPolicyFile";

import { windowsAdmx } from "./policyTemplates.ts";

it("gives every registry value the Windows reader accepts a Group Policy control, except retired ones", () => {
  const admx = windowsAdmx();
  const retired = (path: ReadonlyArray<string>) =>
    path[1] === "updates" || path[1] === "connect" || path[1] === "telemetry";
  for (const [name, { path }] of Object.entries(WINDOWS_POLICY_VALUES)) {
    if (!retired(path)) assert.include(admx, `valueName="${name}"`);
  }
  for (const key of Object.keys(WINDOWS_POLICY_LISTS)) {
    assert.include(admx, `key="SOFTWARE\\Policies\\T3Tools\\T3Code\\${key}"`);
  }
  for (const [name, path] of Object.entries(WINDOWS_POLICY_GROUPS)) {
    if (!retired(path)) assert.include(admx, `valueName="${name}"`);
  }
});
