"use client"

import { useEffect, useState } from "react"
import { format } from "date-fns"
import { Loader2 } from "lucide-react"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

interface Record {
    id: number
    date: string
    systolic: number
    diastolic: number
    pulse: number
    notes: string | null
}

export function HistoryTable({ user }: { user?: string }) {
    const [records, setRecords] = useState<Record[]>([])
    const [isLoading, setIsLoading] = useState(true)

    useEffect(() => {
        fetchRecords()
    }, [user])

    async function fetchRecords() {
        try {
            const url = user ? `/api/records?user=${user}` : "/api/records"
            const res = await fetch(url)
            if (res.ok) {
                const data = await res.json()
                setRecords(data)
            }
        } catch (error) {
            console.error("Failed to load records", error)
        } finally {
            setIsLoading(false)
        }
    }

    if (isLoading) {
        return (
            <div className="flex justify-center p-8">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        )
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>歷史記錄</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="rounded-md border">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>日期</TableHead>
                                <TableHead>血壓 (高/低)</TableHead>
                                <TableHead>脈搏</TableHead>
                                <TableHead>備註</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {records.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={4} className="h-24 text-center">
                                        尚無記錄
                                    </TableCell>
                                </TableRow>
                            ) : (
                                records.map((record) => (
                                    <TableRow key={record.id}>
                                        <TableCell>
                                            {format(new Date(record.date), "yyyy/MM/dd HH:mm")}
                                        </TableCell>
                                        <TableCell>
                                            <span className={record.systolic > 140 ? "text-red-500 font-bold" : ""}>
                                                {record.systolic}
                                            </span>
                                            {" / "}
                                            <span className={record.diastolic > 90 ? "text-red-500 font-bold" : ""}>
                                                {record.diastolic}
                                            </span>
                                        </TableCell>
                                        <TableCell>{record.pulse}</TableCell>
                                        <TableCell className="max-w-[200px] truncate">
                                            {record.notes}
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </div>
            </CardContent>
        </Card>
    )
}
