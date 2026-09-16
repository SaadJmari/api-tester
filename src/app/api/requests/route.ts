import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
    const { name, method, url, headers, body} = await req.json();

    try {
        const savedRequest = await prisma.savedRequest.create({
            data: {
                name,
                method,
                url,
                headers,
                body,
            },
        });

        return NextResponse.json(savedRequest, {status: 201});
    } catch (err) {
        return NextResponse.json(
            {error: err instanceof Error ? err.message: "Failed to save request"},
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
        return NextResponse.json(
            {error: err instanceof Error ? err.message : "Failed to fetch requests"},
            { status: 500},
        );
    }
}