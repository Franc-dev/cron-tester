import { serviceStore, ServiceData } from "@/lib/store";

export interface JobRunResult {
  success: boolean;
  message: string | undefined;
  data: ServiceData | null;
  duration: number;
}

export async function runServiceJob(id: string): Promise<JobRunResult | null> {
  const service = serviceStore.getById(id);

  if (!service) {
    return null;
  }

  serviceStore.update(id, {
    status: "running",
    lastRun: new Date().toISOString(),
    lastMessage: "Processing request...",
  });

  const delay = Math.floor(Math.random() * 1500) + 500;
  await new Promise((resolve) => setTimeout(resolve, delay));

  const isSuccess = Math.random() > 0.1;

  const updatedService = serviceStore.update(id, {
    status: isSuccess ? "success" : "error",
    executionCount: service.executionCount + 1,
    lastDuration: delay,
    lastMessage: isSuccess
      ? "Task completed successfully"
      : "Task failed: Connection timeout",
  });

  return {
    success: isSuccess,
    message: updatedService?.lastMessage,
    data: updatedService ?? null,
    duration: delay,
  };
}

