"use client"

import { useRouter } from "next/navigation"

import { useState, useEffect } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { format } from "date-fns"
// ... imports
import { CalendarIcon, Loader2, User } from "lucide-react"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"

// ...

const formSchema = z.object({
    user: z.enum(["mom", "dad"]), // Or 'user1', 'user2'
    systolic: z.coerce.number().min(50).max(300),
    diastolic: z.coerce.number().min(30).max(200),
    pulse: z.coerce.number().min(30).max(250),
    notes: z.string().optional(),
})

type FormData = z.infer<typeof formSchema>

interface Props {
    onSuccess?: () => void
    defaultUser?: string
}

// ...

export function BloodPressureForm({ onSuccess, defaultUser = "mom" }: Props) {
    // ...
    const {
        register,
        setValue,
        watch,
        handleSubmit,
        reset,
        formState: { errors },
    } = useForm<FormData>({
        resolver: zodResolver(formSchema) as any,
        defaultValues: {
            user: defaultUser as "mom" | "dad",
            notes: "",
        },
    })

    // Update form when prop changes
    useEffect(() => {
        setValue("user", defaultUser as "mom" | "dad")
    }, [defaultUser, setValue])

    const selectedUser = watch("user")

    const router = useRouter()
    const [isLoading, setIsLoading] = useState(false)
    const [lastRecord, setLastRecord] = useState<FormData | null>(null)

    async function onSubmit(data: FormData) {
        setIsLoading(true)
        try {
            const response = await fetch("/api/records", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(data),
            })

            if (!response.ok) {
                throw new Error("Failed to save record")
            }

            setLastRecord(data)
            reset()
            router.refresh()
            onSuccess?.()
        } catch (error) {
            console.error(error)
            alert("Failed to save record. Please try again.")
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <Card className="w-full max-w-md mx-auto shadow-lg border-primary/20">
            <CardHeader>
                <div className="flex items-center justify-between">
                    <CardTitle className="text-2xl text-primary font-bold">今日量測</CardTitle>
                    <div className="flex items-center gap-2">
                        <User className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm font-medium text-muted-foreground">
                            {selectedUser === "mom" ? "媽媽" : "爸爸"}
                        </span>
                    </div>
                </div>
                <CardDescription>
                    {format(new Date(), "yyyy年MM月dd日 EEEE")}
                </CardDescription>
            </CardHeader>
            <form onSubmit={handleSubmit(onSubmit)}>
                <CardContent className="space-y-6">
                    <Tabs
                        value={selectedUser}
                        onValueChange={(val) => setValue("user", val as "mom" | "dad")}
                        className="w-full"
                    >
                        <TabsList className="w-full grid grid-cols-2">
                            <TabsTrigger value="mom">媽媽</TabsTrigger>
                            <TabsTrigger value="dad">爸爸</TabsTrigger>
                        </TabsList>
                    </Tabs>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="systolic" className="text-base">收縮壓 (高)</Label>
                            <div className="relative">
                                <Input
                                    id="systolic"
                                    type="number"
                                    placeholder="120"
                                    className="text-lg h-12"
                                    {...register("systolic")}
                                />
                                <span className="absolute right-3 top-3 text-muted-foreground text-sm">mmHg</span>
                            </div>
                            {errors.systolic && (
                                <p className="text-sm text-destructive">{errors.systolic.message}</p>
                            )}
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="diastolic" className="text-base">舒張壓 (低)</Label>
                            <div className="relative">
                                <Input
                                    id="diastolic"
                                    type="number"
                                    placeholder="80"
                                    className="text-lg h-12"
                                    {...register("diastolic")}
                                />
                                <span className="absolute right-3 top-3 text-muted-foreground text-sm">mmHg</span>
                            </div>
                            {errors.diastolic && (
                                <p className="text-sm text-destructive">{errors.diastolic.message}</p>
                            )}
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="pulse" className="text-base">心跳 (Pulse)</Label>
                        <div className="relative">
                            <Input
                                id="pulse"
                                type="number"
                                placeholder="72"
                                className="text-lg h-12"
                                {...register("pulse")}
                            />
                            <span className="absolute right-3 top-3 text-muted-foreground text-sm">bpm</span>
                        </div>
                        {errors.pulse && (
                            <p className="text-sm text-destructive">{errors.pulse.message}</p>
                        )}
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="notes">備註 (選填)</Label>
                        <Input
                            id="notes"
                            placeholder="例如：服用藥物後..."
                            {...register("notes")}
                        />
                    </div>
                </CardContent>
                <CardFooter className="flex-col space-y-4">
                    <Button
                        type="submit"
                        className="w-full h-12 text-lg font-semibold"
                        disabled={isLoading}
                    >
                        {isLoading && <Loader2 className="mr-2 h-5 w-5 animate-spin" />}
                        {isLoading ? "儲存中..." : "儲存記錄"}
                    </Button>

                    {lastRecord && (
                        <div className="text-sm text-green-600 text-center bg-green-50 p-2 rounded-md w-full animate-in fade-in slide-in-from-bottom-2">
                            ✓ 已儲存: {lastRecord.systolic}/{lastRecord.diastolic}
                        </div>
                    )}
                </CardFooter>
            </form>
        </Card>
    )
}
