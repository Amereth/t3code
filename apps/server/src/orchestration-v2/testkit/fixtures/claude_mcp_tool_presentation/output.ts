import { assert } from "@effect/vitest";
import type { ProviderReplayTranscript } from "@t3tools/contracts";

import type { OrchestratorV2ScenarioResult } from "../../OrchestratorScenario.ts";
import {
  assertBaseProjection,
  assertSemanticProjectionIntegrity,
  assertUserMessagesInclude,
  assertVisibleTurnItemsMirrorLocalTurnItems,
  projectionFor,
} from "../shared.ts";
import { CLAUDE_MCP_TOOL_PRESENTATION_PROMPT } from "./input.ts";

export function assertClaudeMcpToolPresentationOutput(
  result: OrchestratorV2ScenarioResult,
  transcript: ProviderReplayTranscript,
) {
  assertBaseProjection({ result, transcript, runCount: 1, runStatuses: ["completed"] });
  const projection = projectionFor(result, transcript.scenario);
  assertSemanticProjectionIntegrity(projection);
  assertVisibleTurnItemsMirrorLocalTurnItems(projection);
  assertUserMessagesInclude(projection, [CLAUDE_MCP_TOOL_PRESENTATION_PROMPT]);

  const tools = projection.turnItems.flatMap((item) =>
    item.type === "dynamic_tool" ? [item] : [],
  );
  assert.deepEqual(
    tools.map((item) => item.toolName),
    ["mcp__claude_ai_Firecrawl__firecrawl_scrape", "mcp__claude_ai_Firecrawl__firecrawl_map"],
  );
  const [scrape, map] = tools;

  assert.equal(scrape?.status, "completed");
  assert.equal(scrape?.title, "Firecrawl scrape");
  // Claude's `icon_url` names Google's favicon service, so no icon is shown for it.
  assert.equal(scrape?.toolIcon, undefined);
  assert.deepEqual(scrape?.toolSource, {
    key: "mcp:firecrawl",
    name: "Firecrawl",
    kind: "integration",
  });

  assert.equal(map?.status, "completed");
  assert.equal(map?.title, "firecrawl map");
  assert.deepEqual(map?.toolSource, {
    key: "mcp:firecrawl",
    name: "Firecrawl",
    kind: "integration",
  });
}
