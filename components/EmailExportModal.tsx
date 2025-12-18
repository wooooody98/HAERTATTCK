"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Loader2, X, Mail } from "lucide-react"

interface Props {
    isOpen: boolean
    onClose: () => void
    onSend: (email: string) => Promise<void>
}

export function EmailExportModal({ isOpen, onClose, onSend }: Props) {
    const [email, setEmail] = useState("")
    const [isSending, setIsSending] = useState(false)

    if (!isOpen) return null

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!email) return

        setIsSending(true)
        try {
            await onSend(email)
            onClose()
            setEmail("")
        } catch (error) {
            console.error(error)
        } finally {
            setIsSending(false)
        }
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in">
            <div className="bg-white rounded-lg shadow-xl w-full max-w-md overflow-hidden relative animate-in zoom-in-95 duration-200">
                <Button
                    variant="ghost"
                    size="icon"
                    className="absolute right-2 top-2"
                    onClick={onClose}
                >
                    <X className="h-4 w-4" />
                </Button>

                <div className="p-6 space-y-6">
                    <div className="text-center space-y-2">
                        <div className="mx-auto w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                            <Mail className="h-6 w-6 text-blue-600" />
                        </div>
                        <h2 className="text-2xl font-bold tracking-tight">匯出記錄</h2>
                        <p className="text-muted-foreground text-sm">
                            請輸入您的電子信箱，我們會將歷史記錄整理成 CSV 檔案寄送給您。
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="email">電子信箱</Label>
                            <Input
                                id="email"
                                type="email"
                                placeholder="name@example.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />
                        </div>

                        <div className="flex gap-3 pt-2">
                            <Button type="button" variant="outline" className="flex-1" onClick={onClose}>
                                取消
                            </Button>
                            <Button type="submit" className="flex-1" disabled={isSending}>
                                {isSending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                {isSending ? "寄送中..." : "確認寄送"}
                            </Button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    )
}
