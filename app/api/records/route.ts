import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { sendLinePushMessage } from "@/lib/line-bot"
import { format } from "date-fns"

export async function POST(request: Request) {
    try {
        const body = await request.json()
        const { systolic, diastolic, pulse, notes, user } = body

        // Create record in DB
        const record = await prisma.record.create({
            data: {
                systolic: Number(systolic),
                diastolic: Number(diastolic),
                pulse: Number(pulse),
                notes: notes || null,
                user: user || "default",
            },
        })

        // Construct notification message
        const userName = user === "dad" ? "爸爸" : (user === "mom" ? "媽媽" : "家人")
        const message = `
[血壓記錄通知 - ${userName}]
📅 日期：${format(new Date(), "yyyy-MM-dd HH:mm")}
❤️ 收縮壓：${systolic} / 舒張壓：${diastolic}
💓 脈搏：${pulse}
${notes ? `📝 備註：${notes}` : ""}
`.trim()

        // Send notification (fire and forget)
        sendLinePushMessage(message)

        return NextResponse.json(record)
    } catch (error) {
        console.error("Error processing record:", error)
        return NextResponse.json(
            { error: "Failed to create record" },
            { status: 500 }
        )
    }
}

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url)
        const fetchAll = searchParams.get("all") === "true"
        const user = searchParams.get("user")

        const where = user ? { user } : {}

        const records = await prisma.record.findMany({
            where,
            orderBy: {
                createdAt: "desc",
            },
            take: fetchAll ? undefined : 50,
        })
        return NextResponse.json(records)
    } catch (error) {
        console.error("Error fetching records:", error)
        // Return empty array if DB fails so UI doesn't crash
        return NextResponse.json([])
    }
}
