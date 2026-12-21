import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { parseSaveRequestInput } from "@/lib/request-validation";

export async function POST(req: NextRequest) {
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
        const savedRequest = await prisma.savedRequest.create({
            data,
        });

        return NextResponse.json(savedRequest, {status: 201});
    } catch (err) {
        console.error("Failed to save request", err);
        return NextResponse.json(
            {error: "Failed to save request"},
            { status: 500}
        );
    }
}

export async function GET() {
    try {
        const requests = await prisma.savedRequest.findMany({
            orderBy: {createdAt: "desc"},
        });

        return NextResponse.json(requests);
    } catch (err) {
        console.error("Failed to fetch requests", err);
        return NextResponse.json(
            {error: "Failed to fetch requests"},
            { status: 500},
        );
    }
}
