import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { ArrowUpRight, ArrowDownLeft, Calendar, Filter } from "lucide-react"

const transactions = [
  {
    id: "TXN-001",
    date: "2024-01-15",
    property: "Sunset Apartments - Unit 12A",
    type: "Rent Payment",
    amount: 2400,
    status: "Completed",
    category: "Income",
  },
  {
    id: "TXN-002",
    date: "2024-01-14",
    property: "Oak Grove Condos - Unit 5B",
    type: "Maintenance",
    amount: -450,
    status: "Completed",
    category: "Expense",
  },
  {
    id: "TXN-003",
    date: "2024-01-14",
    property: "Pine Street Townhomes - Unit 3",
    type: "Rent Payment",
    amount: 2800,
    status: "Completed",
    category: "Income",
  },
  {
    id: "TXN-004",
    date: "2024-01-13",
    property: "Sunset Apartments - Common Area",
    type: "Utilities",
    amount: -320,
    status: "Pending",
    category: "Expense",
  },
  {
    id: "TXN-005",
    date: "2024-01-12",
    property: "Oak Grove Condos - Unit 8A",
    type: "Security Deposit",
    amount: 2000,
    status: "Completed",
    category: "Income",
  },
  {
    id: "TXN-006",
    date: "2024-01-11",
    property: "Pine Street Townhomes - Unit 1",
    type: "Property Tax",
    amount: -1200,
    status: "Completed",
    category: "Expense",
  },
]

export function RecentTransactions() {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Recent Transactions</CardTitle>
            <CardDescription>Latest financial activities across your property portfolio</CardDescription>
          </div>
          <div className="flex items-center space-x-2">
            <Button variant="outline" size="sm">
              <Calendar className="w-4 h-4 mr-2" />
              Date Range
            </Button>
            <Button variant="outline" size="sm">
              <Filter className="w-4 h-4 mr-2" />
              Filter
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Transaction ID</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Property</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {transactions.map((transaction) => (
              <TableRow key={transaction.id}>
                <TableCell className="font-medium">{transaction.id}</TableCell>
                <TableCell>{new Date(transaction.date).toLocaleDateString()}</TableCell>
                <TableCell className="max-w-[200px] truncate">{transaction.property}</TableCell>
                <TableCell>
                  <div className="flex items-center">
                    {transaction.category === "Income" ? (
                      <ArrowUpRight className="w-3 h-3 mr-1 text-emerald-500" />
                    ) : (
                      <ArrowDownLeft className="w-3 h-3 mr-1 text-red-500" />
                    )}
                    {transaction.type}
                  </div>
                </TableCell>
                <TableCell>
                  <span className={transaction.amount > 0 ? "text-emerald-600" : "text-red-600"}>
                    {transaction.amount > 0 ? "+" : ""}${Math.abs(transaction.amount).toLocaleString()}
                  </span>
                </TableCell>
                <TableCell>
                  <Badge variant={transaction.status === "Completed" ? "default" : "secondary"}>
                    {transaction.status}
                  </Badge>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <div className="flex items-center justify-between mt-4">
          <p className="text-sm text-muted-foreground">Showing 6 of 247 transactions</p>
          <Button variant="outline" size="sm">
            View All Transactions
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
