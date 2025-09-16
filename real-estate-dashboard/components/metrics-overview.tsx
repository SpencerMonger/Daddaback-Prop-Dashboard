import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ArrowUpIcon, ArrowDownIcon, DollarSign, Building2, TrendingUp, Users } from "lucide-react"

const metrics = [
  {
    title: "Total Revenue",
    value: "$2,847,392",
    change: "+12.5%",
    changeType: "positive" as const,
    icon: DollarSign,
    description: "vs last month",
  },
  {
    title: "Active Properties",
    value: "47",
    change: "+3",
    changeType: "positive" as const,
    icon: Building2,
    description: "properties managed",
  },
  {
    title: "Monthly Expenses",
    value: "$184,293",
    change: "-8.2%",
    changeType: "negative" as const,
    icon: TrendingUp,
    description: "vs last month",
  },
  {
    title: "Occupancy Rate",
    value: "94.2%",
    change: "+2.1%",
    changeType: "positive" as const,
    icon: Users,
    description: "current occupancy",
  },
]

export function MetricsOverview() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {metrics.map((metric) => {
        const Icon = metric.icon
        return (
          <Card key={metric.title}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">{metric.title}</CardTitle>
              <Icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{metric.value}</div>
              <div className="flex items-center text-xs text-muted-foreground">
                {metric.changeType === "positive" ? (
                  <ArrowUpIcon className="mr-1 h-3 w-3 text-emerald-500" />
                ) : (
                  <ArrowDownIcon className="mr-1 h-3 w-3 text-red-500" />
                )}
                <span className={metric.changeType === "positive" ? "text-emerald-500" : "text-red-500"}>
                  {metric.change}
                </span>
                <span className="ml-1">{metric.description}</span>
              </div>
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}
