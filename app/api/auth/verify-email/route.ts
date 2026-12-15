export async function GET() { return Response.json({ detail: "Use the verification form" }, { status: 410, headers: { "Cache-Control": "no-store", "Referrer-Policy": "no-referrer" } }) }
