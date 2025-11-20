import { NextRequest, NextResponse } from "next/server";
import { runServiceJob } from "@/lib/run-service-job";

export const dynamic = "force-dynamic";

const MISSING_ID_RESPONSE = NextResponse.json(
  { error: "Missing jobId. Provide ?job=... or JSON { jobId }." },
  { status: 400 }
);

const NOT_FOUND_RESPONSE = NextResponse.json(
  { error: "Service not found" },
  { status: 404 }
);

function getJobIdFromUrl(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  return searchParams.get("job") ?? searchParams.get("id");
}

async function respondForJobId(jobId: string | null | undefined) {
  if (!jobId) {
    return MISSING_ID_RESPONSE;
  }

  const result = await runServiceJob(jobId);

  if (!result) {
    return NOT_FOUND_RESPONSE;
  }

  return NextResponse.json(result);
}

export async function GET(request: NextRequest) {
  return respondForJobId(getJobIdFromUrl(request));
}

export async function POST(request: NextRequest) {
  let bodyJobId: string | undefined;

  try {
    const body = await request.json();
    bodyJobId = body?.jobId ?? body?.id ?? undefined;
  } catch {
    bodyJobId = undefined;
  }

  const jobId = bodyJobId ?? getJobIdFromUrl(request);
  return respondForJobId(jobId);
}

