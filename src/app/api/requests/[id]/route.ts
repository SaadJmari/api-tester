import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { parseSaveRequestInput } from "@/lib/request-validation";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const requestId = Number(id);
  if (!Number.isSafeInteger(requestId) || requestId <= 0) {
    return NextResponse.json({ error: "Invalid request ID" }, { status: 400 });
  }

  try {
    const savedRequest = await prisma.savedRequest.findUnique({
      where: { id: requestId },
    });

    if (!savedRequest) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    return NextResponse.json(savedRequest);
  } catch (error) {
    console.error("Failed to fetch saved request", error);
    return NextResponse.json(
      { error: "Failed to fetch request" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const requestId = Number(id);
  if (!Number.isSafeInteger(requestId) || requestId <= 0) {
    return NextResponse.json({ error: "Invalid request ID" }, { status: 400 });
  }

  try {
    const result = await prisma.savedRequest.deleteMany({
      where: { id: requestId },
    });

    if (result.count === 0) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Failed to delete saved request", error);
    return NextResponse.json(
      { error: "Failed to delete request" },
      { status: 500 }
    );
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const requestId = Number(id);
  if (!Number.isSafeInteger(requestId) || requestId <= 0) {
    return NextResponse.json({ error: "Invalid request ID" }, { status: 400 });
  }

  let input: unknown;
  try {
    input = await req.json();
  } catch {
    return NextResponse.json({ error: "Request body must be valid JSON" }, { status: 400 });
  }
  const data = parseSaveRequestInput(input);
  if (!data) {
    return NextResponse.json({ error: "Name, supported method, URL, string headers, and string body are required" }, { status: 400 });
  }

  try {
    const result = await prisma.savedRequest.updateMany({
      where: { id: requestId },
      data: { ...data, body: data.body ?? null },
    });
    if (result.count === 0) return NextResponse.json({ error: "Not found" }, { status: 404 });
    const savedRequest = await prisma.savedRequest.findUnique({ where: { id: requestId } });
    return NextResponse.json(savedRequest);
  } catch (error) {
    console.error("Failed to update saved request", error);
    return NextResponse.json({ error: "Failed to update request" }, { status: 500 });
  }
}
