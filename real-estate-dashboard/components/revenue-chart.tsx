"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis } from "recharts"

const data = [
  { month: "Jan", revenue: 245000, expenses: 89000 },
  { month: "Feb", revenue: 267000, expenses: 92000 },
  { month: "Mar", revenue: 289000, expenses: 95000 },
  { month: "Apr", revenue: 312000, expenses: 98000 },
  { month: "May", revenue: 298000, expenses: 87000 },
  { month: "Jun", revenue: 334000, expenses: 101000 },
  { month: "Jul", revenue: 356000, expenses: 105000 },
  { month: "Aug", revenue: 342000, expenses: 99000 },
  { month: "Sep", revenue: 378000, expenses: 108000 },
  { month: "Oct", revenue: 389000, expenses: 112000 },
  { month: "Nov", revenue: 401000, expenses: 115000 },
  { month: "Dec", revenue: 423000, expenses: 118000 },
]

const chartConfig = {
  revenue: {
    label: "Revenue",
    color: "hsl(var(--chart-1))",
  },
  expenses: {
    label: "Expenses",
    color: "hsl(var(--chart-2))",
  },
}

export function RevenueChart() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Revenue vs Expenses</CardTitle>
        <CardDescription>Monthly comparison of revenue and expenses for the current year</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data}>
              <XAxis dataKey="month" tick={{ fontSize: 12 }} tickLine={false} axisLine={false} />
              <YAxis
                tick={{ fontSize: 12 }}
                tickLine={false}
                axisLine={false}
                tickFormatter={(value) => `$${(value / 1000).toFixed(0)}k`}
              />
              <ChartTooltip
                content={<ChartTooltipContent />}
                formatter={(value: number) => [`$${value.toLocaleString()}`, ""]}
              />
              <Bar dataKey="revenue" fill="var(--color-chart-1)" radius={[4, 4, 0, 0]} />
              <Bar dataKey="expenses" fill="var(--color-chart-2)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}
