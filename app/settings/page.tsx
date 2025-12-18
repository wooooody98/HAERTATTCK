"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Loader2, ArrowLeft, Save } from "lucide-react"
import { useRouter } from "next/navigation"

export default function SettingsPage() {
    const router = useRouter()
    const [isLoading, setIsLoading] = useState(true)
    const [isSaving, setIsSaving] = useState(false)

    const [settings, setSettings] = useState({
        LINE_CHANNEL_ACCESS_TOKEN: "",
        LINE_USER_ID: "",
        SMTP_HOST: "",
        SMTP_PORT: "",
        SMTP_USER: "",
        SMTP_PASS: "",
        SMTP_FROM: "",
    })

    useEffect(() => {
        fetch("/api/settings")
            .then(res => res.json())
            .then(data => {
                setSettings(prev => ({ ...prev, ...data }))
                setIsLoading(false)
            })
            .catch(err => {
                console.error(err)
                setIsLoading(false)
            })
    }, [])

    const handleChange = (key: string, value: string) => {
        setSettings(prev => ({ ...prev, [key]: value }))
    }

    const handleSave = async () => {
        setIsSaving(true)
        try {
            const res = await fetch("/api/settings", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(settings),
            })
            if (!res.ok) throw new Error("Failed to save")
            alert("設定已儲存")
        } catch (error) {
            console.error(error)
            alert("儲存失敗")
        } finally {
            setIsSaving(false)
        }
    }

    if (isLoading) {
        return <div className="flex h-screen items-center justify-center"><Loader2 className="h-8 w-8 animate-spin" /></div>
    }

    return (
        <div className="min-h-screen bg-slate-50 p-4 md:p-8">
            <div className="max-w-2xl mx-auto space-y-6">
                <div className="flex items-center gap-4">
                    <Button variant="ghost" size="icon" onClick={() => router.push("/")}>
                        <ArrowLeft className="h-5 w-5" />
                    </Button>
                    <h1 className="text-2xl font-bold">系統設定</h1>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle>LINE 通知設定</CardTitle>
                        <CardDescription>設定 LINE Bot 以接收血壓記錄通知</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="space-y-2">
                            <Label>Channel Access Token</Label>
                            <Input
                                value={settings.LINE_CHANNEL_ACCESS_TOKEN}
                                onChange={e => handleChange("LINE_CHANNEL_ACCESS_TOKEN", e.target.value)}
                                type="password"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label>User ID</Label>
                            <Input
                                value={settings.LINE_USER_ID}
                                onChange={e => handleChange("LINE_USER_ID", e.target.value)}
                            />
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Email 匯出設定 (SMTP)</CardTitle>
                        <CardDescription>設定用於寄送 CSV 檔案的信箱伺服器 (例如 Gmail)</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label>SMTP Host</Label>
                                <Input
                                    placeholder="smtp.gmail.com"
                                    value={settings.SMTP_HOST}
                                    onChange={e => handleChange("SMTP_HOST", e.target.value)}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>SMTP Port</Label>
                                <Input
                                    placeholder="587"
                                    value={settings.SMTP_PORT}
                                    onChange={e => handleChange("SMTP_PORT", e.target.value)}
                                />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <Label>SMTP User (Email)</Label>
                            <Input
                                placeholder="your@gmail.com"
                                value={settings.SMTP_USER}
                                onChange={e => handleChange("SMTP_USER", e.target.value)}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label>SMTP Password (App Password)</Label>
                            <Input
                                type="password"
                                value={settings.SMTP_PASS}
                                onChange={e => handleChange("SMTP_PASS", e.target.value)}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label>Sender Name (Optional)</Label>
                            <Input
                                placeholder="VitalLog"
                                value={settings.SMTP_FROM}
                                onChange={e => handleChange("SMTP_FROM", e.target.value)}
                            />
                        </div>
                    </CardContent>
                </Card>

                <div className="flex justify-end">
                    <Button onClick={handleSave} disabled={isSaving} className="w-32">
                        {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                        儲存設定
                    </Button>
                </div>
            </div>
        </div>
    )
}
