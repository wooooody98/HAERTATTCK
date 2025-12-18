"use client"

import { useEffect, useState } from "react"
import {
    Line,
    LineChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
    CartesianGrid,
    Legend
} from "recharts"
import { format } from "date-fns"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

interface Record {
    id: number
    date: string
    systolic: number
    diastolic: number
    pulse: number
}

export function TrendChart({ user }: { user?: string }) {
    const [data, setData] = useState<Record[]>([])

    useEffect(() => {
        async function fetchData() {
            try {
                const url = user ? `/api/records?user=${user}` : "/api/records"
                const res = await fetch(url)
                if (res.ok) {
                    const records = await res.json()
                    // Reverse to show oldest to newest left to right
                    setData([...records].reverse())
                }
            } catch (e) {
                console.error(e)
            }
        }
        fetchData()
    }, [])

    if (data.length === 0) return null

    return (
        <Card>
            <CardHeader>
                <CardTitle>血壓趨勢</CardTitle>
            </CardHeader>
            <CardContent className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={data}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} />
                        <XAxis
                            dataKey="date"
                            tickFormatter={(str) => format(new Date(str), "MM/dd")}
                            tickLine={false}
                            axisLine={false}
                            tickMargin={10}
                            minTickGap={30}
                        />
                        <YAxis
                            domain={[0, 'auto']}
                            hide={false}
                            axisLine={false}
                            tickLine={false}
                        />
                        <Tooltip
                            labelFormatter={(label) => format(new Date(label), "yyyy/MM/dd HH:mm")}
                            contentStyle={{ borderRadius: '8px' }}
                        />
                        <Legend />
                        <Line
                            type="monotone"
                            dataKey="systolic"
                            name="收縮壓"
                            stroke="hsl(0, 84%, 60%)"
                            strokeWidth={2}
                            dot={false}
                            activeDot={{ r: 6 }}
                        />
                        <Line
                            type="monotone"
                            dataKey="diastolic"
                            name="舒張壓"
                            stroke="hsl(221, 83%, 53%)"
                            strokeWidth={2}
                            dot={false}
                            activeDot={{ r: 6 }}
                        />
                    </LineChart>
                </ResponsiveContainer>
            </CardContent>
        </Card>
    )
}
