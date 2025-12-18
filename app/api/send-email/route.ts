import { NextResponse } from "next/server"
import nodemailer from "nodemailer"
import { prisma } from "@/lib/prisma"
import { getSetting } from "@/lib/settings"

export async function POST(request: Request) {
    try {
        const { email } = await request.json()

        if (!email) {
            return NextResponse.json({ error: "Email is required" }, { status: 400 })
        }

        // 1. Fetch data
        const records = await prisma.record.findMany({
            orderBy: { createdAt: "desc" },
        })

        // 2. Generate CSV
        const headers = ["日期", "收縮壓", "舒張壓", "脈搏", "備註"]
        const csvContent = [
            headers.join(","),
            ...records.map((row) => [
                new Date(row.date).toLocaleString(),
                row.systolic,
                row.diastolic,
                row.pulse,
                `"${(row.notes || "").replace(/"/g, '""')}"`
            ].join(","))
        ].join("\n")

        // 3. Send Email
        const host = await getSetting("SMTP_HOST", "smtp.gmail.com")
        const port = Number(await getSetting("SMTP_PORT", "587"))
        const user = await getSetting("SMTP_USER")
        const pass = await getSetting("SMTP_PASS")
        const from = await getSetting("SMTP_FROM", '"VitalLog" <noreply@vitallog.com>')

        if (!user || !pass) {
            console.log("Mock Email Sending: SMTP credentials missing (User/Pass). CSV content length:", csvContent.length)
            // For demo purposes, we return success but log warning
        } else {
            const transporter = nodemailer.createTransport({
                host,
                port,
                secure: port === 465, // true for 465, false for other ports
                auth: { user, pass },
            })

            await transporter.sendMail({
                from,
                to: email,
                subject: "VitalLog 血壓記錄匯出",
                text: "您的血壓記錄匯出檔案已準備好，請參考附件。",
                attachments: [
                    {
                        filename: `vital-log_export_${new Date().toISOString().split('T')[0]}.csv`,
                        content: "\uFEFF" + csvContent, // Add BOM for Excel
                    },
                ],
            })
        }

        return NextResponse.json({ success: true })
    } catch (error) {
        console.error("Email send error:", error)
        return NextResponse.json(
            { error: "Failed to send email" },
            { status: 500 }
        )
    }
}
