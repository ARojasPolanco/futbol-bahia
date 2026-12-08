import { NextResponse } from "next/server";

export function GET() {
  return NextResponse.json({
    status: "ok",
    service: "futbol-bahia",
    timestamp: new Date().toISOString(),
  });
}
