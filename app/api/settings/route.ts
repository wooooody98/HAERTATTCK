import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getSetting } from "@/lib/settings"

const KEYS = [
    "LINE_CHANNEL_ACCESS_TOKEN",
    "LINE_USER_ID",
    "SMTP_HOST",
    "SMTP_PORT",
    "SMTP_USER",
    "SMTP_PASS",
    "SMTP_FROM"
]

export async function GET() {
    try {
        const result: Record<string, string> = {}

        for (const key of KEYS) {
            result[key] = await getSetting(key)
        }

        return NextResponse.json(result)
    } catch (error) {
        return NextResponse.json({ error: "Failed to fetch settings" }, { status: 500 })
    }
}

export async function POST(request: Request) {
    try {
        const body = await request.json()

        // Save to DB
        for (const [key, value] of Object.entries(body)) {
            if (KEYS.includes(key)) {
                await prisma.setting.upsert({
                    where: { key },
                    update: { value: String(value) },
                    create: { key, value: String(value) },
                })
            }
        }

        return NextResponse.json({ success: true })
    } catch (error) {
        return NextResponse.json({ error: "Failed to save settings" }, { status: 500 })
    }
}
