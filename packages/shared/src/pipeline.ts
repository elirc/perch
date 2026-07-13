import type { Application, PipelineStage } from "./recruiting.js";

export type StageActivity = Readonly<{ id: string; organizationId: string; applicationId: string; actorId: string; type: "stage_moved"; fromStageId: string; toStageId: string; reason: string; occurredAt: string }>;

export function moveApplication(application: Application, destination: PipelineStage, pipeline: readonly PipelineStage[], actorId: string, reason: string, activityId: string, now: string) {
  if (destination.jobId !== application.jobId || !pipeline.some((stage) => stage.id === destination.id)) throw new Error("Destination stage is not in the application pipeline");
  if (destination.id === application.currentStageId) throw new Error("Application is already in this stage");
  const activity: StageActivity = { id: activityId, organizationId: application.organizationId, applicationId: application.id, actorId, type: "stage_moved", fromStageId: application.currentStageId, toStageId: destination.id, reason: reason.trim(), occurredAt: now };
  return { application: { ...application, currentStageId: destination.id, version: application.version + 1 }, activity };
}
