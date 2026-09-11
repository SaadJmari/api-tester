import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
    const {method, url, headers, body} = await req.json();

    try {
        const response = await fetch(url, {
            method,
            headers,
            body: method !== "GET" && method !== "HEAD" ? body : undefined,
        });

        const responseBody = await response.text();

        return NextResponse.json({
            status: response.status,
            statusText: response.statusText,
            headers: Object.fromEntries(response.headers.entries()),
            body: responseBody,
        });
    } catch(error) {
        return NextResponse.json(
            {error: error instanceof Error ? error.message : "Request failed"},
            {status: 500}
        );
    }
}