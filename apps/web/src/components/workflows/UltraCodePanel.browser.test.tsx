import { ULTRA_CODE_SCRIPT_STEP, type WorkflowStep } from "@t3tools/contracts";
import { expect, it, vi } from "vite-plus/test";

import "~/index.css";
import { render } from "../../../test/render";
import { UltraCodePanel } from "./UltraCodePanel";

it("opens agent transcripts and displays the saved script as inert code", async () => {
  const agent: WorkflowStep = {
    name: "1.1 Trace callers",
    kind: "agent",
    status: "running",
    threadId: "worker",
    environmentId: null,
    attempts: 1,
    startedAt: "2026-01-01T12:00:00Z",
    endedAt: null,
    detail: null,
    result: null,
    said: null,
  };
  const script = {
    phases: [{ inspect: [{ name: "Trace callers", brief: "Locate <button> handlers" }] }],
  };
  const open = vi.fn();
  await using screen = await render(
    <UltraCodePanel
      steps={[
        {
          ...agent,
          name: ULTRA_CODE_SCRIPT_STEP,
          threadId: null,
          kind: "step",
          status: "completed",
          result: script,
        },
        agent,
      ]}
      ended={false}
      onOpenThread={open}
    />,
  );
  await screen.getByRole("button", { name: /Trace callers/ }).click();
  expect(open).toHaveBeenCalledWith({ threadId: "worker", environmentId: null });
  const toggle = screen.getByRole("button", { name: "Raw script" });
  await toggle.click();
  expect(document.querySelector("pre")?.textContent).toBe(JSON.stringify(script, null, 2));
  expect(document.querySelector("pre button")).toBeNull();
  await toggle.click();
  expect(document.querySelector("pre")).toBeNull();
});
