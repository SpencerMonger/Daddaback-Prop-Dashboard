"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation'; // Import useRouter
import { supabase } from '@/lib/supabase'; // Import Supabase client
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import { ArrowLeft } from "lucide-react"; // Import the ArrowLeft icon
import axios from 'axios'; // Import axios for API calls

const ManualEntryPage = () => {
  const [transactionType, setTransactionType] = useState<'income' | 'expense'>('expense');
  const [amount, setAmount] = useState<string>('');
  const [date, setDate] = useState<Date | undefined>(new Date());
  const [description, setDescription] = useState<string>('');
  const [category, setCategory] = useState<string>('');
  const [property, setProperty] = useState<string>('');
  const [vendor, setVendor] = useState<string>(''); // New state for vendor
  const [tenant, setTenant] = useState<string>(''); // New state for tenant
  const [properties, setProperties] = useState<any[]>([]); // State to store properties from API

  const router = useRouter(); // Initialize useRouter

  // Fetch properties from the backend on component mount
  useEffect(() => {
    const fetchProperties = async () => {
      try {
        const response = await axios.get('http://localhost:3001/properties'); // Assuming backend runs on port 3001
        setProperties(response.data);
      } catch (error) {
        console.error('Error fetching properties:', error);
      }
    };

    fetchProperties();
  }, []); // Empty dependency array means this effect runs once on mount

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const newTransaction = {
      type: transactionType,
      amount: parseFloat(amount),
      date: date?.toISOString(),
      description,
      category: category, // Map category to category
      property: property, // Map property to property
      vendor: transactionType === 'expense' ? vendor : undefined, // Add vendor for expenses
      tenant: transactionType === 'income' ? tenant : undefined, // Add tenant for income
    };

    try {
      const { data, error } = await supabase
        .from('transactions')
        .insert([newTransaction])
        .select();

      if (error) {
        throw error;
      }

      console.log('Transaction submitted successfully!', data);
      // Reset form fields
      setTransactionType('expense');
      setAmount('');
      setDate(new Date());
      setDescription('');
      setCategory('');
      setProperty('');
      setVendor(''); // Reset vendor field
      setTenant(''); // Reset tenant field

      // Redirect to the transactions overview page
      router.push('/transactions');
    } catch (error: any) {
      console.error('Error submitting transaction:', error.message);
      alert(`An error occurred while submitting the transaction: ${error.message}`);
    }
  };

  // Placeholder data for categories - properties will come from API
  const categories = ['Rent Income', 'Salary', 'Utilities', 'Maintenance', 'Mortgage', 'Insurance', 'Other'];
  // const properties = ['Property A', 'Property B', 'Property C', 'N/A']; // Removed placeholder

  return (
    <main className="flex-1 overflow-y-auto p-6 space-y-6">
      <div className="space-y-2">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="icon" onClick={() => router.back()}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <h1 className="text-3xl font-bold text-balance">Manual Income & Expense Entry</h1>
        </div>
        <p className="text-muted-foreground text-pretty">
          Add new income or expense transactions manually.
        </p>
      </div>

      <Card className="w-full max-w-2xl mx-auto">
        <CardHeader>
          <CardTitle>Enter Transaction Details</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid w-full items-center gap-4">
              <div className="flex flex-col space-y-1.5">
                <Label htmlFor="transactionType">Transaction Type</Label>
                <Select value={transactionType} onValueChange={(value: 'income' | 'expense') => setTransactionType(value)}>
                  <SelectTrigger id="transactionType">
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="income">Income</SelectItem>
                    <SelectItem value="expense">Expense</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {transactionType === 'expense' && ( // Conditionally render for expenses
                <div className="flex flex-col space-y-1.5">
                  <Label htmlFor="vendor">Vendor</Label>
                  <Input
                    id="vendor"
                    type="text"
                    placeholder="Enter vendor name"
                    value={vendor}
                    onChange={(e) => setVendor(e.target.value)}
                  />
                </div>
              )}

              {transactionType === 'income' && ( // Conditionally render for income
                <div className="flex flex-col space-y-1.5">
                  <Label htmlFor="tenant">Tenant</Label>
                  <Input
                    id="tenant"
                    type="text"
                    placeholder="Enter tenant name"
                    value={tenant}
                    onChange={(e) => setTenant(e.target.value)}
                  />
                </div>
              )}

              <div className="flex flex-col space-y-1.5">
                <Label htmlFor="amount">Amount</Label>
                <Input
                  id="amount"
                  type="number"
                  placeholder="Enter amount"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  required
                />
              </div>

              <div className="flex flex-col space-y-1.5">
                <Label htmlFor="date">Date</Label>
                <Calendar
                  mode="single"
                  selected={date}
                  onSelect={setDate}
                  className="rounded-md border shadow"
                />
              </div>

              <div className="flex flex-col space-y-1.5">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  placeholder="Enter transaction description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  required
                />
              </div>

              <div className="flex flex-col space-y-1.5">
                <Label htmlFor="category">Category</Label>
                <Select value={category} onValueChange={setCategory} required>
                  <SelectTrigger id="category">
                    <SelectValue placeholder="Select a category" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((cat) => (
                      <SelectItem key={cat} value={cat}>
                        {cat}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex flex-col space-y-1.5">
                <Label htmlFor="property">Property</Label>
                <Select value={property} onValueChange={setProperty} required>
                  <SelectTrigger id="property">
                    <SelectValue placeholder="Select a property" />
                  </SelectTrigger>
                  <SelectContent>
                    {properties.map((prop: any) => (
                      <SelectItem key={prop._id} value={prop.name}>
                        {prop.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <CardFooter className="flex justify-end p-0 pt-6">
              <Button type="submit">Add Transaction</Button>
            </CardFooter>
          </form>
        </CardContent>
      </Card>
    </main>
  );
};

export default ManualEntryPage; 