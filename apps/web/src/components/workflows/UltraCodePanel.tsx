import { ULTRA_CODE_SCRIPT_STEP, type WorkflowStep } from "@t3tools/contracts";
import { useGT } from "gt-react";
import { ArrowUpRightIcon, BotIcon, CodeIcon } from "lucide-react";
import { useState } from "react";

import { MessageCopyButton } from "../chat/MessageCopyButton";
import { Button } from "../ui/button";
import type { WorkflowThreadTarget } from "./WorkflowRunFeed";

export function UltraCodePanel({
  steps,
  ended,
  onOpenThread,
}: {
  readonly steps: ReadonlyArray<WorkflowStep>;
  readonly ended: boolean;
  readonly onOpenThread: (target: WorkflowThreadTarget) => void;
}) {
  const gt = useGT();
  const [raw, setRaw] = useState(false);
  const agents = steps.filter((step) => step.kind === "agent");
  const script = steps.find((step) => step.name === ULTRA_CODE_SCRIPT_STEP)?.result;
  const source = raw && script ? JSON.stringify(script, null, 2) : null;
  const completed = agents.filter((step) => step.status === "completed").length;
  return (
    <section className="mt-4 overflow-hidden rounded-lg border border-border">
      <div className="flex items-center gap-2 bg-muted/40 px-3 py-2 text-xs">
        <BotIcon className="size-4" />
        <h3 className="font-medium">{gt`Agents`}</h3>
        <span className="me-auto text-muted-foreground tabular-nums">
          {completed}/{agents.length}
        </span>
        {script ? (
          <Button size="xs" variant="ghost" aria-expanded={raw} onClick={() => setRaw(!raw)}>
            <CodeIcon />
            {gt`Raw script`}
          </Button>
        ) : null}
        {source ? (
          <MessageCopyButton size="icon-xs" variant="ghost" label={gt`Copy code`} text={source} />
        ) : null}
      </div>
      {source ? (
        <pre
          dir="ltr"
          className="max-h-80 overflow-auto border-t border-border p-3 font-mono text-xs leading-relaxed whitespace-pre-wrap [overflow-wrap:anywhere]"
        >
          {source}
        </pre>
      ) : null}
      {agents.map(({ name, status, threadId, environmentId }) => (
        <button
          key={name}
          type="button"
          disabled={!threadId}
          onClick={() => threadId && onOpenThread({ threadId, environmentId })}
          className="flex w-full items-center gap-2 border-t border-border px-3 py-2 text-start text-xs enabled:cursor-pointer enabled:hover:bg-muted/50"
        >
          <span className="min-w-0 flex-1 truncate">{name}</span>
          <span className={status === "failed" ? "text-destructive" : "text-muted-foreground"}>
            {status === "completed"
              ? gt`Completed`
              : status === "failed"
                ? gt`Failed`
                : ended
                  ? gt`Stopped`
                  : gt`Running`}
          </span>
          <ArrowUpRightIcon className="size-3 text-muted-foreground" />
        </button>
      ))}
    </section>
  );
}
