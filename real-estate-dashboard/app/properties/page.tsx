"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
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

const PropertiesOverviewPage = () => {
  const router = useRouter();
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchProperties = async () => {
      try {
        const { data, error } = await supabase
          .from('properties')
          .select('*')
          .order('created_at', { ascending: false });

        if (error) {
          throw error;
        }

        setProperties(data as Property[]);
      } catch (err: any) {
        console.error("Failed to fetch properties:", err.message);
        setError(`Failed to load properties: ${err.message}. Please try again later.`);
      } finally {
        setLoading(false);
      }
    };

    fetchProperties();
  }, []);

  if (loading) {
    return (
      <main className="flex-1 overflow-y-auto p-6 space-y-6">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold text-balance">Properties Overview</h1>
          <p className="text-muted-foreground text-pretty">
            Loading properties...
          </p>
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="flex-1 overflow-y-auto p-6 space-y-6">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold text-balance">Properties Overview</h1>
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
          <h1 className="text-3xl font-bold text-balance">Properties Overview</h1>
        </div>
        <p className="text-muted-foreground text-pretty">
          View and manage all your real estate properties.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Properties</CardTitle>
        </CardHeader>
        <CardContent>
          {properties.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Address</TableHead>
                  <TableHead>City</TableHead>
                  <TableHead>State</TableHead>
                  <TableHead>Zip Code</TableHead>
                  <TableHead className="text-right">Purchase Price</TableHead>
                  <TableHead className="text-right">Rent Amount</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {properties.map((property) => (
                  <TableRow key={property.id}>
                    <TableCell>{property.address}</TableCell>
                    <TableCell>{property.city || 'N/A'}</TableCell>
                    <TableCell>{property.state || 'N/A'}</TableCell>
                    <TableCell>{property.zip_code || 'N/A'}</TableCell>
                    <TableCell className="text-right">${property.purchase_price?.toFixed(2) || 'N/A'}</TableCell>
                    <TableCell className="text-right">${property.rent_amount?.toFixed(2) || 'N/A'}</TableCell>
                    <TableCell>{property.description || 'N/A'}</TableCell>
                    <TableCell>
                      <Button variant="outline" size="sm" onClick={() => router.push(`/properties/${property.id}/edit`)}>
                        Edit
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <p className="text-muted-foreground">No properties found. Add one to get started.</p>
          )}
        </CardContent>
      </Card>
    </main>
  );
};

export default PropertiesOverviewPage; 