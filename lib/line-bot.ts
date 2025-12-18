import { getSetting } from "@/lib/settings"

export async function sendLinePushMessage(text: string) {
    const token = await getSetting("LINE_CHANNEL_ACCESS_TOKEN")
    const userId = await getSetting("LINE_USER_ID")

    if (!token) {
        console.warn("LINE_CHANNEL_ACCESS_TOKEN is not set")
        return false
    }

    if (!userId) {
        console.warn("LINE_USER_ID is not set")
        return false
    }

    try {
        const response = await fetch("https://api.line.me/v2/bot/message/push", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`,
            },
            body: JSON.stringify({
                to: userId,
                messages: [
                    {
                        type: "text",
                        text: text,
                    },
                ],
            }),
        })

        if (!response.ok) {
            const errorText = await response.text()
            console.error("Failed to send LINE push message", errorText)
            return false
        }

        return true
    } catch (error) {
        console.error("Error sending LINE push message", error)
        return false
    }
}
