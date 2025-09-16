"use client";

import React, { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from 'sonner';
import { ArrowLeft } from "lucide-react";

interface Property {
  id: string;
  created_at: string;
  address: string;
  city?: string;
  state?: string;
  zip_code?: string;
  purchase_price?: number;
  rent_amount?: number;
  description?: string;
}

const EditPropertyPage = () => {
  const router = useRouter();
  const params = useParams();
  const propertyId = params.id as string;
  const [formData, setFormData] = useState<Property | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!propertyId) return;

    const fetchProperty = async () => {
      try {
        const { data, error } = await supabase
          .from('properties')
          .select('*')
          .eq('id', propertyId)
          .single();

        if (error) {
          throw error;
        }

        setFormData(data as Property);
      } catch (err: any) {
        console.error("Failed to fetch property:", err.message);
        setError(`Failed to load property: ${err.message}. Please try again later.`);
        toast.error(`Failed to load property: ${err.message}`);
      } finally {
        setLoading(false);
      }
    };

    fetchProperty();
  }, [propertyId]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { id, value } = e.target;
    setFormData((prev) => {
      if (!prev) return null;
      return {
        ...prev,
        [id]: value,
      };
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData) return;

    setLoading(true);
    try {
      const { error } = await supabase
        .from('properties')
        .update({
          address: formData.address,
          city: formData.city || null,
          state: formData.state || null,
          zip_code: formData.zip_code || null,
          purchase_price: formData.purchase_price ? parseFloat(formData.purchase_price.toString()) : null,
          rent_amount: formData.rent_amount ? parseFloat(formData.rent_amount.toString()) : null,
          description: formData.description || null,
        })
        .eq('id', propertyId);

      if (error) {
        throw error;
      }

      toast.success('Property updated successfully!');
      router.push('/properties');
    } catch (err: any) {
      console.error("Error updating property:", err.message);
      toast.error(`Failed to update property: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <main className="flex-1 overflow-y-auto p-6 space-y-6">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold text-balance">Edit Property</h1>
          <p className="text-muted-foreground text-pretty">
            Loading property details...
          </p>
        </div>
      </main>
    );
  }

  if (error || !formData) {
    return (
      <main className="flex-1 overflow-y-auto p-6 space-y-6">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold text-balance">Edit Property</h1>
          <p className="text-destructive text-pretty">
            Error: {error || 'Property not found.'}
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
          <h1 className="text-3xl font-bold text-balance">Edit Property</h1>
        </div>
        <p className="text-muted-foreground text-pretty">
          Update the details for the property: {formData.address}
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
                <Input id="city" placeholder="Anytown" value={formData.city || ''} onChange={handleChange} />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="state">State</Label>
                <Input id="state" placeholder="CA" value={formData.state || ''} onChange={handleChange} />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="zip_code">Zip Code</Label>
                <Input id="zip_code" placeholder="90210" value={formData.zip_code || ''} onChange={handleChange} />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="purchase_price">Purchase Price</Label>
                <Input id="purchase_price" type="number" placeholder="500000.00" value={formData.purchase_price?.toString() || ''} onChange={handleChange} />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="rent_amount">Rent Amount (Monthly)</Label>
                <Input id="rent_amount" type="number" placeholder="2500.00" value={formData.rent_amount?.toString() || ''} onChange={handleChange} />
              </div>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="description">Description</Label>
              <Textarea id="description" placeholder="Brief description of the property" value={formData.description || ''} onChange={handleChange} />
            </div>
          </CardContent>
          <CardFooter className="border-t px-6 py-4">
            <Button type="submit" disabled={loading}>
              {loading ? 'Saving...' : 'Save Changes'}
            </Button>
          </CardFooter>
        </Card>
      </form>
    </main>
  );
};

export default EditPropertyPage; 