"use client";

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from 'sonner'; // For notifications
import { ArrowLeft } from "lucide-react";

const AddNewPropertyPage = () => {
  const router = useRouter();
  const [formData, setFormData] = useState({
    address: '',
    city: '',
    state: '',
    zip_code: '',
    purchase_price: '',
    rent_amount: '',
    description: '',
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { id, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [id]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data, error } = await supabase.from('properties').insert([
        {
          address: formData.address,
          city: formData.city || null,
          state: formData.state || null,
          zip_code: formData.zip_code || null,
          purchase_price: formData.purchase_price ? parseFloat(formData.purchase_price) : null,
          rent_amount: formData.rent_amount ? parseFloat(formData.rent_amount) : null,
          description: formData.description || null,
        },
      ]).select();

      if (error) {
        throw error;
      }

      toast.success('Property added successfully!');
      router.push('/properties'); // Redirect to properties overview
    } catch (err: any) {
      console.error("Error adding property:", err.message);
      toast.error(`Failed to add property: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex-1 overflow-y-auto p-6 space-y-6">
      <div className="space-y-2">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="icon" onClick={() => router.back()}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <h1 className="text-3xl font-bold text-balance">Add New Property</h1>
        </div>
        <p className="text-muted-foreground text-pretty">
          Enter the details for a new real estate property.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Property Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-2">
              <Label htmlFor="address">Address</Label>
              <Input id="address" placeholder="123 Main St" value={formData.address} onChange={handleChange} required />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="city">City</Label>
                <Input id="city" placeholder="Anytown" value={formData.city} onChange={handleChange} />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="state">State</Label>
                <Input id="state" placeholder="CA" value={formData.state} onChange={handleChange} />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="zip_code">Zip Code</Label>
                <Input id="zip_code" placeholder="90210" value={formData.zip_code} onChange={handleChange} />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="purchase_price">Purchase Price</Label>
                <Input id="purchase_price" type="number" placeholder="500000.00" value={formData.purchase_price} onChange={handleChange} />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="rent_amount">Rent Amount (Monthly)</Label>
                <Input id="rent_amount" type="number" placeholder="2500.00" value={formData.rent_amount} onChange={handleChange} />
              </div>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="description">Description</Label>
              <Textarea id="description" placeholder="Brief description of the property" value={formData.description} onChange={handleChange} />
            </div>
          </CardContent>
          <CardFooter className="border-t px-6 py-4">
            <Button type="submit" disabled={loading}>
              {loading ? 'Adding...' : 'Add Property'}
            </Button>
          </CardFooter>
        </Card>
      </form>
    </main>
  );
};

export default AddNewPropertyPage; 