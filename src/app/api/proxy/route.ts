import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
    const {method, url, headers, body} = await req.json();

    try {
        const response = await fetch(url, {
            method,
            headers,
            body: method !== "GET" && method !== "HEAD" ? body : undefined,
        });

        const responseBody = await response.text();

        await prisma.requestHistory.create({
            data: {
                method,
                url,
                headers,
                body,
                status: response.status,
            },
        });

        return NextResponse.json({
            status: response.status,
            statusText: response.statusText,
            headers: Object.fromEntries(response.headers.entries()),
            body: responseBody,
        });
    } catch(error) {
        
        await prisma.requestHistory.create({
            data: {
                method,
                url,
                headers,
                body,
                status: null,
            },
        });

        return NextResponse.json(
            {error: error instanceof Error ? error.message : "Request failed"},
            {status: 500}
        );
    }
}