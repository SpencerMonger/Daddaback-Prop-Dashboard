import { DashboardHeader } from "@/components/dashboard-header"
import { DashboardSidebar } from "@/components/dashboard-sidebar"
import { MetricsOverview } from "@/components/metrics-overview"
import { RevenueChart } from "@/components/revenue-chart"
import { RecentTransactions } from "@/components/recent-transactions"
import { PropertyOverview } from "@/components/property-overview"

export default function DashboardPage() {
  return (
    <div className="flex h-screen bg-background">
      <DashboardSidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <DashboardHeader />
        <main className="flex-1 overflow-y-auto p-6 space-y-6">
          <div className="space-y-2">
            <h1 className="text-3xl font-bold text-balance">Real Estate Dashboard</h1>
            <p className="text-muted-foreground text-pretty">
              Monitor your property portfolio, track transactions, and analyze financial performance.
            </p>
          </div>

          <MetricsOverview />

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <RevenueChart />
            <PropertyOverview />
          </div>

          <RecentTransactions />
        </main>
      </div>
    </div>
  )
}
