import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { MapPin, Bed, Bath, Square } from "lucide-react"

const properties = [
  {
    id: 1,
    name: "Sunset Apartments",
    address: "123 Main St, Downtown",
    type: "Apartment Complex",
    units: 24,
    occupied: 22,
    monthlyRevenue: 48000,
    status: "Excellent",
    bedrooms: "1-3",
    bathrooms: "1-2",
    sqft: "650-1200",
  },
  {
    id: 2,
    name: "Oak Grove Condos",
    address: "456 Oak Ave, Midtown",
    type: "Condominium",
    units: 16,
    occupied: 15,
    monthlyRevenue: 32000,
    status: "Good",
    bedrooms: "2-4",
    bathrooms: "2-3",
    sqft: "900-1800",
  },
  {
    id: 3,
    name: "Pine Street Townhomes",
    address: "789 Pine St, Suburbs",
    type: "Townhouse",
    units: 8,
    occupied: 7,
    monthlyRevenue: 21000,
    status: "Fair",
    bedrooms: "3-4",
    bathrooms: "2-3",
    sqft: "1200-1600",
  },
]

export function PropertyOverview() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Property Portfolio</CardTitle>
        <CardDescription>Overview of your managed properties and their performance</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {properties.map((property) => (
          <div key={property.id} className="border rounded-lg p-4 space-y-3">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-semibold">{property.name}</h3>
                <div className="flex items-center text-sm text-muted-foreground mt-1">
                  <MapPin className="w-3 h-3 mr-1" />
                  {property.address}
                </div>
              </div>
              <Badge
                variant={
                  property.status === "Excellent" ? "default" : property.status === "Good" ? "secondary" : "outline"
                }
              >
                {property.status}
              </Badge>
            </div>

            <div className="grid grid-cols-3 gap-4 text-sm">
              <div className="flex items-center">
                <Bed className="w-3 h-3 mr-1 text-muted-foreground" />
                <span>{property.bedrooms} bed</span>
              </div>
              <div className="flex items-center">
                <Bath className="w-3 h-3 mr-1 text-muted-foreground" />
                <span>{property.bathrooms} bath</span>
              </div>
              <div className="flex items-center">
                <Square className="w-3 h-3 mr-1 text-muted-foreground" />
                <span>{property.sqft} sqft</span>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="text-sm">
                <span className="text-muted-foreground">Occupancy: </span>
                <span className="font-medium">
                  {property.occupied}/{property.units} units
                </span>
                <span className="text-muted-foreground ml-2">
                  ({Math.round((property.occupied / property.units) * 100)}%)
                </span>
              </div>
              <div className="text-sm font-medium">${property.monthlyRevenue.toLocaleString()}/mo</div>
            </div>

            <Button variant="outline" size="sm" className="w-full bg-transparent">
              View Details
            </Button>
          </div>
        ))}
      </CardContent>
    </Card>
  )
}
