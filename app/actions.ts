"use client";

export interface JobResult<T = unknown> {
  success: boolean;
  status: string;
  duration: number;
  data: T;
}

export async function triggerJob(url: string, token?: string): Promise<JobResult> {
  const startedAt = performance.now();

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    });

    const data = await response.json().catch(() => ({}));
    const duration = Math.round(performance.now() - startedAt);

    if (!response.ok) {
      return {
        success: false,
        status: `HTTP ${response.status}`,
        duration,
        data,
      };
    }

    return {
      success: true,
      status: "Completed",
      duration,
      data,
    };
  } catch (error) {
    const duration = Math.round(performance.now() - startedAt);
    return {
      success: false,
      status: "Network Error",
      duration,
      data: { error: error instanceof Error ? error.message : String(error) },
    };
  }
}

