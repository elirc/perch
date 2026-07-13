import type { PipelineStage } from "./recruiting.js";

export function positionBetween(before?: number, after?: number) {
  if (before === undefined && after === undefined) return 1000;
  if (before === undefined) return after! - 1000;
  if (after === undefined) return before + 1000;
  if (!(before < after)) throw new Error("Ordering bounds must increase");
  return before + (after - before) / 2;
}

export function reorderStage(stages: readonly PipelineStage[], movingId: string, beforeId?: string): PipelineStage[] {
  const moving = stages.find((stage) => stage.id === movingId);
  if (!moving) throw new Error("Moving stage not found");
  const remaining = stages.filter((stage) => stage.id !== movingId).sort((left, right) => left.position - right.position);
  const index = beforeId === undefined ? remaining.length : remaining.findIndex((stage) => stage.id === beforeId);
  if (index < 0) throw new Error("Target stage not found");
  const position = positionBetween(remaining[index - 1]?.position, remaining[index]?.position);
  return [...remaining, { ...moving, position }].sort((left, right) => left.position - right.position);
}
