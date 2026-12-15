import assert from "node:assert/strict"
import test from "node:test"
import { designRoles } from "../lib/studio-design.ts"

test("design projection replaces stale role and grid CSS with allowed tokens", () => {
  const design = { template_id: "savage-rise", version: 1,
    typography: { heading: "serif", body: "url(x)", unknown: "sans" }, grids: { catalog: "large", categories: "bad" } }
  assert.equal(designRoles({}, design.template_id), undefined)
  assert.equal(designRoles({ design }, "another"), undefined)
  assert.deepEqual(designRoles({ design }, design.template_id), { typography: { heading: "serif" }, grids: { catalog: "large" } })
  assert.deepEqual(designRoles({ design: { ...design, typography: {}, grids: {} } }, design.template_id),
    { typography: {}, grids: {} })
})

test("light overrides are scoped to the assigned renderer and clear on reset", async () => {
  const { lightVariables } = await import("../lib/studio-design.ts")
  const design = { template_id: "savage-rise", version: 1, typography: {}, grids: {} }
  const colors = { light: { accent: "#2563EB", text: "url(x)" } }
  assert.deepEqual(lightVariables({ colors }), {})
  assert.deepEqual(Object.keys(lightVariables({ design, colors })), ["--studio-accent"])
  assert.deepEqual(lightVariables({ design }), {})
})
