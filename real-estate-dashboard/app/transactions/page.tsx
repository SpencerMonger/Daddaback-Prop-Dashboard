"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation'; // Import useRouter
// Remove Supabase import: import { supabase } from '@/lib/supabase'; // Import Supabase client
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { RecentTransactions } from "@/components/recent-transactions"; // Assuming this component exists and can be reused
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"; // Assuming this exists
import { Button } from "@/components/ui/button"; // Import Button
import { ArrowLeft } from "lucide-react"; // Import the ArrowLeft icon

const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:3001';

interface Transaction {
  _id: string; // Changed from 'id' to '_id' to match NeDB
  date: string;
  description: string;
  amount: number;
  type: 'income' | 'expense';
  category?: string;
  // Removed property_id as it's not directly used in the frontend display
  propertyId?: string; // Add propertyId to the interface
  property?: { address: string }; // Nested property object for display
  vendor?: string; // New field for expense transactions
  tenant?: string; // New field for income transactions
}

const TransactionsOverviewPage = () => {
  const router = useRouter(); // Initialize useRouter
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchTransactions = async () => {
      try {
        // Fetch from your Node.js backend instead of Supabase
        const response = await fetch(`${BASE_URL}/transactions`);
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();

        // The `data` from your backend needs to be mapped to the Transaction interface
        setTransactions(data.map((item: any) => ({
          ...item,
          // Ensure property is an object with address, or default to N/A
          property: item.propertyId ? { address: item.propertyId } : { address: 'N/A' }, // Assuming propertyId is the address for simplicity or fetch actual property details if needed
        })) as Transaction[]);

      } catch (err: any) {
        console.error("Failed to fetch transactions:", err.message);
        setError(`Failed to load transactions: ${err.message}. Please try again later.`);
      } finally {
        setLoading(false);
      }
    };

    fetchTransactions();
  }, []); // Empty dependency array means this effect runs once on mount

  // Placeholder for transaction data - in a real app, these would come from an API
  // const transactions = [
  //   { id: '1', date: '2025-09-01', description: 'Rent Income', amount: 1200, type: 'income' },
  //   { id: '2', date: '2025-09-02', description: 'Electricity Bill', amount: -150, type: 'expense' },
  //   { id: '3', date: '2025-09-03', description: 'Maintenance', amount: -300, type: 'expense' },
  //   { id: '4', date: '2025-09-04', description: 'Deposit', amount: 500, type: 'income' },
  // ];

  if (loading) {
    return (
      <main className="flex-1 overflow-y-auto p-6 space-y-6">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold text-balance">Transactions Overview</h1>
          <p className="text-muted-foreground text-pretty">
            Loading transactions...
          </p>
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="flex-1 overflow-y-auto p-6 space-y-6">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold text-balance">Transactions Overview</h1>
          <p className="text-destructive text-pretty">
            Error: {error}
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="flex-1 overflow-y-auto p-6 space-y-6">
      <div className="space-y-2">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="icon" onClick={() => router.back()}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <h1 className="text-3xl font-bold text-balance">Transactions Overview</h1>
        </div>
        <p className="text-muted-foreground text-pretty">
          View and manage all your income and expense transactions.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Transactions</CardTitle>
        </CardHeader>
        <CardContent>
          {transactions.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Property</TableHead>
                  <TableHead>Vendor</TableHead> {/* New TableHead */}
                  <TableHead>Tenant</TableHead> {/* New TableHead */}
                  <TableHead className="text-right">Amount</TableHead>
                  <TableHead>Type</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {transactions.map((transaction) => (
                  <TableRow key={transaction._id}> {/* Use transaction._id for key */}
                    <TableCell>{new Date(transaction.date).toLocaleDateString()}</TableCell>
                    <TableCell>{transaction.description}</TableCell>
                    <TableCell>{transaction.category || 'N/A'}</TableCell>
                    <TableCell>{transaction.property?.address || 'N/A'}</TableCell>
                    <TableCell>{transaction.vendor || 'N/A'}</TableCell> {/* New TableCell */}
                    <TableCell>{transaction.tenant || 'N/A'}</TableCell> {/* New TableCell */}
                    <TableCell className="text-right">${transaction.amount.toFixed(2)}</TableCell>
                    <TableCell>{transaction.type}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <p className="text-muted-foreground">No transactions found. Add one using the Manual Entry page.</p>
          )}
        </CardContent>
      </Card>
    </main>
  );
};

export default TransactionsOverviewPage; 