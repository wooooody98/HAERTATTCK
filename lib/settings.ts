import { prisma } from "@/lib/prisma"

export async function getSetting(key: string, defaultValue: string = "") {
    const setting = await prisma.setting.findUnique({
        where: { key },
    })
    return setting?.value ?? process.env[key] ?? defaultValue
}
