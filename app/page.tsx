"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ThemeToggle } from "@/components/theme-toggle"
import {
  Utensils,
  Star,
  Clock,
  MapPin,
  Calendar,
  Package,
  AlertCircle,
  CheckCircle,
  XCircle,
  Users,
  List,
  Plus,
} from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Input } from "@/components/ui/input"

// Type definitions
type Review = {
  id: string
  orderId: string
  userId: string
  userName: string
  rating: number
  comment: string
  date: string
  helpful: number
}

type Order = {
  id: string
  offerId: string
  offerTitle: string
  sellerId: string
  sellerName: string
  buyerId: string
  buyerName: string
  quantity: number
  totalCredits: number
  status: "pending" | "confirmed" | "ready" | "completed" | "cancelled" | "refunded"
  orderDate: string
  pickupDate: string
  pickupTime: string
  pickupLocation: string
  specialInstructions?: string
  cancelReason?: string
  image?: string
  rating?: number
  review?: string
  reviewDate?: string
}

type CreditTransaction = {
  id: string
  type: "purchase" | "earned" | "spent" | "commission"
  amount: number
  description: string
  date: string
  orderId?: string
  paymentId?: string
}

type Offer = {
  id: string
  title: string
  description: string
  sellerId: string
  sellerName: string
  date: string
  availableQuantity: number
  originalQuantity: number
  price: number
  rating: number
  reviewCount: number
  images: string[]
  ingredients: string[]
  allergens: string[]
  availableFrom: string
  availableTo: string
  pickupLocation: string
  isActive: boolean
}

type AllergenOption = {
  id: string
  name: string
  icon: string
}

type User = {
  id: string
  name: string
  email: string
  image: string
  phone?: string
  bio?: string
  joinDate: string
  totalOrders: number
  totalSales: number
  averageRating: number
  reviewCount: number
  workspace: string
}

interface Tribe {
  id: string
  name: string
  description: string
  location: {
    address: string
    floor?: string
    coordinates: { lat: number; lng: number }
  }
  ownerId: string
  ownerName: string
  memberCount: number
  isPrivate: boolean
  createdDate: string
  members?: string[]
}

interface UserTribe {
  id: string
  name: string
  role: "owner" | "member"
  memberCount: number
}

// Moved getStatusIcon and getStatusColor functions outside OrdersTab to make them accessible to OrderCard
const getStatusIcon = (status: Order["status"]) => {
  switch (status) {
    case "pending":
      return <Clock className="h-4 w-4 text-yellow-500" />
    case "confirmed":
      return <CheckCircle className="h-4 w-4 text-blue-500" />
    case "ready":
      return <Package className="h-4 w-4 text-green-500" />
    case "completed":
      return <CheckCircle className="h-4 w-4 text-green-600" />
    case "cancelled":
    case "refunded":
      return <XCircle className="h-4 w-4 text-red-500" />
    default:
      return <Clock className="h-4 w-4 text-gray-500" />
  }
}

const getStatusColor = (status: Order["status"]) => {
  switch (status) {
    case "pending":
      return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200"
    case "confirmed":
      return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200"
    case "ready":
      return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
    case "completed":
      return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
    case "cancelled":
    case "refunded":
      return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200"
    default:
      return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200"
  }
}

function HomeTab() {
  const [showInviteDialog, setShowInviteDialog] = useState(false)
  const [showCreditDialog, setShowCreditDialog] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedAllergens, setSelectedAllergens] = useState<string[]>([])
  const [showFilters, setShowFilters] = useState(false)

  const [showTribeDialog, setShowTribeDialog] = useState(false)
  const [showCreateTribeDialog, setShowCreateTribeDialog] = useState(false)
  const [showTribeEditDialog, setShowTribeEditDialog] = useState(false)
  const [selectedTribeForEdit, setSelectedTribeForEdit] = useState<UserTribe | null>(null)
  const [userTribes, setUserTribes] = useState<UserTribe[]>([
    {
      id: "tribe-1",
      name: "Marketing Team",
      role: "member",
      memberCount: 12,
    },
    {
      id: "tribe-owner-1", 
      name: "Engineering Hub",
      role: "owner",
      memberCount: 8,
    },
  ])

  const [creditBalance, setCreditBalance] = useState(12)
  const [creditTransactions] = useState<CreditTransaction[]>([
    {
      id: "tx-1",
      type: "purchase",
      amount: 10,
      description: "Credit purchase - 10 credits",
      date: "2024-01-15",
      paymentId: "pay_123",
    },
    {
      id: "tx-2",
      type: "spent",
      amount: -1,
      description: "Thai Green Curry by Mike K.",
      date: "2024-01-14",
      orderId: "order-1",
    },
    {
      id: "tx-3",
      type: "earned",
      amount: 1,
      description: "Pasta Salad sold to Emma L.",
      date: "2024-01-13",
      orderId: "order-2",
    },
    {
      id: "tx-4",
      type: "commission",
      amount: 2.5,
      description: "Commission from Pasta Salad sale",
      date: "2024-01-13",
      orderId: "order-2",
    },
  ])

  const [reviews] = useState<Review[]>([
    {
      id: "review-1",
      orderId: "order-1",
      userId: "user-1",
      userName: "John D.",
      rating: 5,
      comment:
        "Absolutely delicious! The curry was perfectly spiced and the rice was fluffy. Mike really knows how to cook authentic Thai food.",
      date: "2024-01-14",
      helpful: 3,
    },
    {
      id: "review-2",
      orderId: "order-4",
      userId: "user-4",
      userName: "Emma L.",
      rating: 5,
      comment: "Fresh and healthy! The pasta salad was exactly what I needed for lunch. Great portion size too.",
      date: "2024-01-13",
      helpful: 2,
    },
    {
      id: "review-3",
      orderId: "order-5",
      userId: "user-2",
      userName: "Sarah M.",
      rating: 4,
      comment: "Really good Buddha bowl! The tahini dressing was amazing. Only wish there was a bit more quinoa.",
      date: "2024-01-12",
      helpful: 1,
    },
  ])

  const [orders, setOrders] = useState<Order[]>([
    {
      id: "order-1",
      offerId: "offer-2",
      offerTitle: "Thai Green Curry",
      sellerId: "user-3",
      sellerName: "Mike K.",
      buyerId: "user-1",
      buyerName: "John Doe",
      quantity: 1,
      totalCredits: 1,
      status: "completed",
      orderDate: "2024-01-14T10:30:00Z",
      pickupDate: "2024-01-14",
      pickupTime: "12:30",
      pickupLocation: "Office Kitchen - 1st Floor",
      image: "/thai-green-curry.png",
      rating: 5,
      review: "Absolutely delicious! The curry was perfectly spiced and the rice was fluffy.",
      reviewDate: "2024-01-14",
    },
    {
      id: "order-2",
      offerId: "offer-1",
      offerTitle: "Homemade Pasta Salad",
      sellerId: "user-1",
      sellerName: "John Doe",
      buyerId: "user-4",
      buyerName: "Emma L.",
      quantity: 1,
      totalCredits: 1,
      status: "ready",
      orderDate: "2024-01-13T09:15:00Z",
      pickupDate: "2024-01-15",
      pickupTime: "13:00",
      pickupLocation: "Office Kitchen - 2nd Floor",
      image: "/colorful-pasta-salad.png",
    },
    {
      id: "order-3",
      offerId: "offer-3",
      offerTitle: "Vegan Buddha Bowl",
      sellerId: "user-4",
      sellerName: "Emma L.",
      buyerId: "user-1",
      buyerName: "John Doe",
      quantity: 1,
      totalCredits: 1,
      status: "confirmed",
      orderDate: "2024-01-15T11:45:00Z",
      pickupDate: "2024-01-15",
      pickupTime: "12:00",
      pickupLocation: "Office Kitchen - 3rd Floor",
      image: "/vegan-buddha-bowl.png",
    },
  ])

  const offers: Offer[] = [
    {
      id: "offer-1",
      title: "Homemade Pasta Salad",
      description:
        "Fresh pasta salad with cherry tomatoes, mozzarella, and basil. Made with organic ingredients from my garden.",
      sellerId: "user-2",
      sellerName: "Sarah M.",
      date: new Date().toISOString().split("T")[0],
      availableQuantity: 3,
      originalQuantity: 5,
      price: 1,
      rating: 4.8,
      reviewCount: 12,
      images: ["/colorful-pasta-salad.png"],
      ingredients: ["Pasta", "Cherry tomatoes", "Mozzarella", "Basil", "Olive oil", "Balsamic vinegar"],
      allergens: ["gluten", "dairy"],
      availableFrom: "11:30",
      availableTo: "14:00",
      pickupLocation: "Office Kitchen - 2nd Floor",
      isActive: true,
    },
    {
      id: "offer-2",
      title: "Thai Green Curry",
      description: "Authentic Thai green curry with chicken, vegetables, and jasmine rice. Medium spice level.",
      sellerId: "user-3",
      sellerName: "Mike K.",
      date: new Date().toISOString().split("T")[0],
      availableQuantity: 2,
      originalQuantity: 4,
      price: 1,
      rating: 4.9,
      reviewCount: 8,
      images: ["/thai-green-curry.png"],
      ingredients: ["Chicken", "Green curry paste", "Coconut milk", "Thai basil", "Jasmine rice", "Bell peppers"],
      allergens: [],
      availableFrom: "12:00",
      availableTo: "13:30",
      pickupLocation: "Office Kitchen - 1st Floor",
      isActive: true,
    },
    {
      id: "offer-3",
      title: "Vegan Buddha Bowl",
      description: "Nutritious bowl with quinoa, roasted vegetables, avocado, and tahini dressing.",
      sellerId: "user-4",
      sellerName: "Emma L.",
      date: new Date().toISOString().split("T")[0],
      availableQuantity: 4,
      originalQuantity: 4,
      price: 1,
      rating: 4.7,
      reviewCount: 15,
      images: ["/vegan-buddha-bowl.png"],
      ingredients: ["Quinoa", "Sweet potato", "Chickpeas", "Avocado", "Kale", "Tahini", "Lemon"],
      allergens: ["sesame"],
      availableFrom: "11:00",
      availableTo: "15:00",
      pickupLocation: "Office Kitchen - 3rd Floor",
      isActive: true,
    },
  ]

  const allergenOptions: AllergenOption[] = [
    { id: "gluten", name: "Gluten-Free", icon: "🌾" },
    { id: "dairy", name: "Dairy-Free", icon: "🥛" },
    { id: "nuts", name: "Nut-Free", icon: "🥜" },
    { id: "sesame", name: "Sesame-Free", icon: "🌰" },
    { id: "soy", name: "Soy-Free", icon: "🫘" },
    { id: "eggs", name: "Egg-Free", icon: "🥚" },
  ]

  const filteredOffers = offers.filter((offer) => {
    const matchesSearch =
      offer.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      offer.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      offer.sellerName.toLowerCase().includes(searchQuery.toLowerCase())

    const matchesAllergens =
      selectedAllergens.length === 0 || !selectedAllergens.some((allergen) => offer.allergens.includes(allergen))

    return matchesSearch && matchesAllergens
  })

  const handlePlaceOrder = (offer: Offer, quantity = 1) => {
    if (creditBalance < offer.price * quantity) {
      alert("Insufficient credits!")
      return
    }

    const newOrder: Order = {
      id: `order-${Date.now()}`,
      offerId: offer.id,
      offerTitle: offer.title,
      sellerId: offer.sellerId,
      sellerName: offer.sellerName,
      buyerId: "user-1",
      buyerName: "John Doe",
      quantity,
      totalCredits: offer.price * quantity,
      status: "pending",
      orderDate: new Date().toISOString(),
      pickupDate: offer.date,
      pickupTime: offer.availableFrom,
      pickupLocation: offer.pickupLocation,
      image: offer.images[0],
    }

    setOrders((prev) => [newOrder, ...prev])
    setCreditBalance((prev) => prev - offer.price * quantity)

    alert(`Order placed successfully! Order ID: ${newOrder.id}`)
  }

  return (
    <div className="p-4 space-y-6">
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold flex items-center space-x-2">
              <Users className="h-5 w-5 text-purple-600" />
              <span>Table Tribes</span>
            </h3>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowTribeDialog(true)}
              className="text-purple-600 hover:text-purple-700"
            >
              <Plus className="h-4 w-4 mr-1" />
              Join/Create
            </Button>
          </div>

          {userTribes.length === 0 ? (
            <div className="text-center py-4">
              <Users className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
              <p className="text-sm text-muted-foreground mb-3">Connect with colleagues by joining a tribe</p>
              <Button onClick={() => setShowTribeDialog(true)} className="bg-purple-600 hover:bg-purple-700">
                Connect to a Tribe
              </Button>
            </div>
          ) : (
            <div className="space-y-2">
              {userTribes.map((tribe) => (
                <div key={tribe.id} className="flex items-center justify-between p-2 bg-muted rounded-lg">
                  <div className="flex-1">
                    <p className="font-medium text-sm">{tribe.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {tribe.memberCount} members • {tribe.role}
                    </p>
                  </div>
                  <div className="flex items-center space-x-2">
                    {tribe.role === "owner" && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setSelectedTribeForEdit(tribe)
                          setShowTribeEditDialog(true)
                        }}
                        className="text-blue-600 hover:text-blue-700"
                      >
                        Edit
                      </Button>
                    )}
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setUserTribes((prev) => prev.filter((t) => t.id !== tribe.id))
                      }}
                      className="text-red-600 hover:text-red-700"
                    >
                      {tribe.role === "owner" ? "Delete" : "Leave"}
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <h2 className="text-xl font-semibold">Today's Offerings</h2>
          <Badge variant="secondary">{filteredOffers.length} available</Badge>
        </div>

        {filteredOffers.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center">
              <Utensils className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">No offerings found</h3>
              <p className="text-muted-foreground">
                {searchQuery || selectedAllergens.length > 0
                  ? "Try adjusting your search or filters"
                  : "Be the first to share a delicious meal today!"}
              </p>
            </CardContent>
          </Card>
        ) : (
          filteredOffers.map((offer) => (
            <EnhancedLunchboxCard
              key={offer.id}
              offer={offer}
              onPlaceOrder={handlePlaceOrder}
              creditBalance={creditBalance}
              reviews={reviews.filter((r) => orders.find((o) => o.id === r.orderId)?.offerId === offer.id)}
            />
          ))
        )}
      </div>

      <TribeDiscoveryDialog
        open={showTribeDialog}
        onOpenChange={setShowTribeDialog}
        onCreateTribe={() => {
          setShowTribeDialog(false)
          setShowCreateTribeDialog(true)
        }}
        onJoinTribe={(tribe) => {
          const newUserTribe: UserTribe = {
            id: tribe.id,
            name: tribe.name,
            role: "member",
            memberCount: tribe.memberCount + 1,
          }
          setUserTribes((prev) => [...prev, newUserTribe])
          setShowTribeDialog(false)
        }}
      />

      <CreateTribeDialog
        open={showCreateTribeDialog}
        onOpenChange={setShowCreateTribeDialog}
        onCreateTribe={(tribeData) => {
          const newUserTribe: UserTribe = {
            id: `tribe-${Date.now()}`,
            name: tribeData.name,
            role: "owner",
            memberCount: 1,
          }
          setUserTribes((prev) => [...prev, newUserTribe])
          setShowCreateTribeDialog(false)
        }}
      />

      <TribeEditDialog
        open={showTribeEditDialog}
        onOpenChange={setShowTribeEditDialog}
        tribe={selectedTribeForEdit}
        onSaveTribe={(updatedTribe) => {
          setUserTribes((prev) => 
            prev.map((t) => 
              t.id === updatedTribe.id 
                ? { ...t, name: updatedTribe.name, memberCount: updatedTribe.memberCount }
                : t
            )
          )
          setShowTribeEditDialog(false)
          setSelectedTribeForEdit(null)
        }}
      />
    </div>
  )
}

function TribeDiscoveryDialog({
  open,
  onOpenChange,
  onCreateTribe,
  onJoinTribe,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  onCreateTribe: () => void
  onJoinTribe: (tribe: Tribe) => void
}) {
  const [searchQuery, setSearchQuery] = useState("")
  const [viewMode, setViewMode] = useState<"list" | "map">("list")

  const availableTribes: Tribe[] = [
    {
      id: "tribe-2",
      name: "Engineering Team",
      description: "Software engineers sharing homemade meals",
      location: {
        address: "Tech Building, 123 Innovation St",
        floor: "3rd Floor",
        coordinates: { lat: 40.7128, lng: -74.006 },
      },
      ownerId: "user-5",
      ownerName: "Alex Chen",
      memberCount: 18,
      isPrivate: false,
      createdDate: "2024-01-10",
    },
    {
      id: "tribe-3",
      name: "Design Squad",
      description: "Creative minds, creative meals",
      location: {
        address: "Creative Hub, 456 Design Ave",
        floor: "2nd Floor",
        coordinates: { lat: 40.7589, lng: -73.9851 },
      },
      ownerId: "user-6",
      ownerName: "Maya Patel",
      memberCount: 8,
      isPrivate: false,
      createdDate: "2024-01-08",
    },
    {
      id: "tribe-4",
      name: "Sales Warriors",
      description: "Fueling success, one meal at a time",
      location: {
        address: "Business Center, 789 Commerce Blvd",
        floor: "1st Floor",
        coordinates: { lat: 40.7505, lng: -73.9934 },
      },
      ownerId: "user-7",
      ownerName: "Jordan Kim",
      memberCount: 15,
      isPrivate: true,
      createdDate: "2024-01-05",
    },
  ]

  const filteredTribes = availableTribes.filter(
    (tribe) =>
      !tribe.isPrivate &&
      (tribe.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        tribe.description.toLowerCase().includes(searchQuery.toLowerCase())),
  )

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-hidden">
        <DialogHeader>
          <DialogTitle>Discover Table Tribes</DialogTitle>
          <DialogDescription>Find and join tribes near you to share meals with colleagues</DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="flex space-x-2">
            <div className="flex-1">
              <Input
                placeholder="Search tribes..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full"
              />
            </div>
            <div className="flex border rounded-lg">
              <Button
                variant={viewMode === "list" ? "default" : "ghost"}
                size="sm"
                onClick={() => setViewMode("list")}
                className="rounded-r-none"
              >
                <List className="h-4 w-4" />
              </Button>
              <Button
                variant={viewMode === "map" ? "default" : "ghost"}
                size="sm"
                onClick={() => setViewMode("map")}
                className="rounded-l-none"
              >
                <MapPin className="h-4 w-4" />
              </Button>
            </div>
          </div>

          <div className="max-h-96 overflow-y-auto">
            {viewMode === "list" ? (
              <div className="space-y-3">
                {filteredTribes.map((tribe) => (
                  <Card key={tribe.id} className="p-4">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <h4 className="font-semibold">{tribe.name}</h4>
                        <p className="text-sm text-muted-foreground mb-2">{tribe.description}</p>
                        <div className="flex items-center space-x-4 text-xs text-muted-foreground">
                          <span className="flex items-center space-x-1">
                            <Users className="h-3 w-3" />
                            <span>{tribe.memberCount} members</span>
                          </span>
                          <span className="flex items-center space-x-1">
                            <MapPin className="h-3 w-3" />
                            <span>{tribe.location.address}</span>
                          </span>
                          <span>by {tribe.ownerName}</span>
                        </div>
                      </div>
                      <Button
                        size="sm"
                        onClick={() => onJoinTribe(tribe)}
                        className="bg-purple-600 hover:bg-purple-700"
                      >
                        Join
                      </Button>
                    </div>
                  </Card>
                ))}
                {filteredTribes.length === 0 && (
                  <div className="text-center py-8">
                    <Users className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                    <p className="text-muted-foreground mb-4">No tribes found nearby</p>
                    <Button onClick={onCreateTribe} className="bg-purple-600 hover:bg-purple-700">
                      Create Your Own Tribe
                    </Button>
                  </div>
                )}
              </div>
            ) : (
              <div className="h-96 bg-muted rounded-lg flex items-center justify-center">
                <div className="text-center">
                  <MapPin className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <p className="text-muted-foreground mb-4">Interactive map view</p>
                  <p className="text-sm text-muted-foreground">Map integration would show tribe locations here</p>
                </div>
              </div>
            )}
          </div>

          <div className="flex justify-between pt-4 border-t">
            <Button variant="outline" onClick={onCreateTribe}>
              <Plus className="h-4 w-4 mr-2" />
              Create New Tribe
            </Button>
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

function CreateTribeDialog({
  open,
  onOpenChange,
  onCreateTribe,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  onCreateTribe: (tribeData: any) => void
}) {
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    address: "",
    floor: "",
    isPrivate: false,
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.name || !formData.address) return

    onCreateTribe(formData)
    setFormData({
      name: "",
      description: "",
      address: "",
      floor: "",
      isPrivate: false,
    })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Create New Tribe</DialogTitle>
          <DialogDescription>Start your own tribe and invite colleagues to join</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="tribe-name">Tribe Name *</Label>
            <Input
              id="tribe-name"
              value={formData.name}
              onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
              placeholder="e.g., Marketing Team"
              required
            />
          </div>

          <div>
            <Label htmlFor="tribe-description">Description</Label>
            <Textarea
              id="tribe-description"
              value={formData.description}
              onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
              placeholder="Brief description of your tribe..."
              rows={3}
            />
          </div>

          <div>
            <Label htmlFor="tribe-address">Location *</Label>
            <Input
              id="tribe-address"
              value={formData.address}
              onChange={(e) => setFormData((prev) => ({ ...prev, address: e.target.value }))}
              placeholder="Building address"
              required
            />
          </div>

          <div>
            <Label htmlFor="tribe-floor">Floor/Room (Optional)</Label>
            <Input
              id="tribe-floor"
              value={formData.floor}
              onChange={(e) => setFormData((prev) => ({ ...prev, floor: e.target.value }))}
              placeholder="e.g., 3rd Floor, Room 301"
            />
          </div>

          <div className="flex items-center space-x-2">
            <input
              type="checkbox"
              id="tribe-private"
              checked={formData.isPrivate}
              onChange={(e) => setFormData((prev) => ({ ...prev, isPrivate: e.target.checked }))}
              className="rounded"
            />
            <Label htmlFor="tribe-private" className="text-sm">
              Make this tribe private (invitation only)
            </Label>
          </div>

          <div className="flex justify-end space-x-2 pt-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" className="bg-purple-600 hover:bg-purple-700">
              Create Tribe
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function TribeEditDialog({
  open,
  onOpenChange,
  tribe,
  onSaveTribe,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  tribe: UserTribe | null
  onSaveTribe: (tribe: { id: string; name: string; memberCount: number }) => void
}) {
  const [tribeMembers, setTribeMembers] = useState([
    { id: "member-1", name: "Alice Johnson", email: "alice@company.com", joinDate: "2024-01-15" },
    { id: "member-2", name: "Bob Smith", email: "bob@company.com", joinDate: "2024-01-18" },
    { id: "member-3", name: "Carol Davis", email: "carol@company.com", joinDate: "2024-01-22" },
  ])
  const [showInviteForm, setShowInviteForm] = useState(false)
  const [inviteEmail, setInviteEmail] = useState("")
  const [tribeName, setTribeName] = useState(tribe?.name || "")

  // Update form when tribe changes
  useEffect(() => {
    if (tribe) {
      setTribeName(tribe.name)
    }
  }, [tribe])

  const handleSave = () => {
    if (tribe && tribeName.trim()) {
      onSaveTribe({
        id: tribe.id,
        name: tribeName.trim(),
        memberCount: tribeMembers.length + 1 // +1 for owner
      })
    }
  }

  const handleRemoveMember = (memberId: string) => {
    setTribeMembers(prev => prev.filter(m => m.id !== memberId))
  }

  const handleInviteMember = () => {
    if (inviteEmail.trim()) {
      const newMember = {
        id: `member-${Date.now()}`,
        name: inviteEmail.split('@')[0], // Use email prefix as name for demo
        email: inviteEmail.trim(),
        joinDate: new Date().toISOString().split('T')[0]
      }
      setTribeMembers(prev => [...prev, newMember])
      setInviteEmail("")
      setShowInviteForm(false)
    }
  }

  if (!tribe) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-hidden">
        <DialogHeader>
          <DialogTitle>Manage Tribe: {tribe.name}</DialogTitle>
          <DialogDescription>
            Edit tribe settings and manage members
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 overflow-y-auto">
          {/* Tribe Settings */}
          <div className="space-y-4">
            <h3 className="font-semibold">Tribe Settings</h3>
            <div>
              <Label htmlFor="tribe-name-edit">Tribe Name</Label>
              <Input
                id="tribe-name-edit"
                value={tribeName}
                onChange={(e) => setTribeName(e.target.value)}
                placeholder="Enter tribe name"
              />
            </div>
          </div>

          {/* Member Management */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold">Members ({tribeMembers.length + 1})</h3>
              <Button
                onClick={() => setShowInviteForm(!showInviteForm)}
                size="sm"
                className="bg-purple-600 hover:bg-purple-700"
              >
                <Plus className="h-4 w-4 mr-1" />
                Invite Member
              </Button>
            </div>

            {/* Invite Form */}
            {showInviteForm && (
              <Card className="p-4">
                <div className="space-y-3">
                  <Label htmlFor="invite-email">Email Address</Label>
                  <div className="flex space-x-2">
                    <Input
                      id="invite-email"
                      type="email"
                      value={inviteEmail}
                      onChange={(e) => setInviteEmail(e.target.value)}
                      placeholder="colleague@company.com"
                      className="flex-1"
                    />
                    <Button onClick={handleInviteMember} size="sm">
                      Send Invite
                    </Button>
                    <Button 
                      onClick={() => setShowInviteForm(false)} 
                      variant="outline" 
                      size="sm"
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              </Card>
            )}

            {/* Owner */}
            <div className="p-3 border rounded-lg bg-purple-50 dark:bg-purple-950">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">You (Owner)</p>
                  <p className="text-sm text-muted-foreground">john.doe@example.com</p>
                </div>
                <Badge variant="secondary">Owner</Badge>
              </div>
            </div>

            {/* Members List */}
            <div className="space-y-2">
              {tribeMembers.map((member) => (
                <div key={member.id} className="p-3 border rounded-lg">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">{member.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {member.email} • Joined {new Date(member.joinDate).toLocaleDateString()}
                      </p>
                    </div>
                    <Button
                      onClick={() => handleRemoveMember(member.id)}
                      variant="ghost"
                      size="sm"
                      className="text-red-600 hover:text-red-700"
                    >
                      Remove
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="flex justify-end space-x-2 pt-4 border-t">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleSave} className="bg-purple-600 hover:bg-purple-700">
            Save Changes
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}

function EnhancedLunchboxCard({
  offer,
  onPlaceOrder,
  creditBalance,
  reviews,
}: {
  offer: Offer
  onPlaceOrder: (offer: Offer, quantity: number) => void
  creditBalance: number
  reviews: Review[]
}) {
  const [showDetails, setShowDetails] = useState(false)
  const [showOrderDialog, setShowOrderDialog] = useState(false)
  const [showReviews, setShowReviews] = useState(false)

  return (
    <>
      <Card
        className="overflow-hidden cursor-pointer hover:shadow-md transition-shadow"
        onClick={() => setShowDetails(true)}
      >
        <div className="aspect-video bg-muted relative">
          <img src={offer.images[0] || "/placeholder.svg"} alt={offer.title} className="w-full h-full object-cover" />
          {offer.availableQuantity < offer.originalQuantity && (
            <Badge className="absolute top-2 right-2 bg-orange-500">
              {offer.originalQuantity - offer.availableQuantity} sold
            </Badge>
          )}
        </div>
        <CardContent className="p-4">
          <div className="space-y-2">
            <div className="flex justify-between items-start">
              <h3 className="font-semibold text-lg">{offer.title}</h3>
              <span className="text-purple-600 font-semibold">{offer.price} credit</span>
            </div>
            <p className="text-sm text-muted-foreground line-clamp-2">{offer.description}</p>
            <p className="text-sm text-muted-foreground">by {offer.sellerName}</p>

            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center space-x-1">
                <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                <span className="font-medium">{offer.rating}</span>
                <span className="text-muted-foreground">({offer.reviewCount})</span>
                {reviews.length > 0 && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-auto p-0 text-xs text-purple-600 hover:text-purple-700"
                    onClick={(e) => {
                      e.stopPropagation()
                      setShowReviews(true)
                    }}
                  >
                    View Reviews
                  </Button>
                )}
              </div>
              <span className="text-muted-foreground">{offer.availableQuantity} available</span>
            </div>

            <div className="flex items-center space-x-4 text-xs text-muted-foreground">
              <div className="flex items-center space-x-1">
                <Clock className="h-3 w-3" />
                <span>
                  {offer.availableFrom} - {offer.availableTo}
                </span>
              </div>
              <div className="flex items-center space-x-1">
                <MapPin className="h-3 w-3" />
                <span className="truncate">{offer.pickupLocation}</span>
              </div>
            </div>

            {offer.allergens.length > 0 && (
              <div className="flex flex-wrap gap-1">
                {offer.allergens.map((allergen) => (
                  <Badge key={allergen} variant="outline" className="text-xs">
                    Contains {allergen}
                  </Badge>
                ))}
              </div>
            )}

            <Button
              className="w-full bg-purple-600 hover:bg-purple-700"
              disabled={creditBalance < offer.price || offer.availableQuantity === 0}
              onClick={(e) => {
                e.stopPropagation()
                setShowOrderDialog(true)
              }}
            >
              {creditBalance < offer.price
                ? "Insufficient Credits"
                : offer.availableQuantity === 0
                  ? "Sold Out"
                  : "Order Now"}
            </Button>
          </div>
        </CardContent>
      </Card>

      <Dialog open={showOrderDialog} onOpenChange={setShowOrderDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm Order</DialogTitle>
            <DialogDescription>
              You're about to order {offer.title} by {offer.sellerName}
            </DialogDescription>
          </DialogHeader>
          <OrderConfirmationForm
            offer={offer}
            creditBalance={creditBalance}
            onConfirm={(quantity) => {
              onPlaceOrder(offer, quantity)
              setShowOrderDialog(false)
            }}
            onCancel={() => setShowOrderDialog(false)}
          />
        </DialogContent>
      </Dialog>

      {/* ... existing code for other dialogs ... */}
    </>
  )
}

function OrderConfirmationForm({
  offer,
  creditBalance,
  onConfirm,
  onCancel,
}: {
  offer: Offer
  creditBalance: number
  onConfirm: (quantity: number) => void
  onCancel: () => void
}) {
  const [quantity, setQuantity] = useState(1)
  const [specialInstructions, setSpecialInstructions] = useState("")

  const totalCredits = offer.price * quantity
  const canAfford = creditBalance >= totalCredits

  return (
    <div className="space-y-4">
      <div className="flex items-center space-x-4">
        <img
          src={offer.images[0] || "/placeholder.svg"}
          alt={offer.title}
          className="w-16 h-16 object-cover rounded-lg"
        />
        <div className="flex-1">
          <h4 className="font-semibold">{offer.title}</h4>
          <p className="text-sm text-muted-foreground">by {offer.sellerName}</p>
          <p className="text-sm text-muted-foreground">
            Pickup: {offer.pickupLocation} at {offer.availableFrom}
          </p>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="quantity">Quantity</Label>
        <Select value={quantity.toString()} onValueChange={(value) => setQuantity(Number.parseInt(value))}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {Array.from({ length: Math.min(offer.availableQuantity, 5) }, (_, i) => i + 1).map((num) => (
              <SelectItem key={num} value={num.toString()}>
                {num} {num === 1 ? "portion" : "portions"}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="instructions">Special Instructions (Optional)</Label>
        <Textarea
          id="instructions"
          placeholder="Any special requests or dietary notes..."
          value={specialInstructions}
          onChange={(e) => setSpecialInstructions(e.target.value)}
          rows={2}
        />
      </div>

      <Card className="bg-purple-50 dark:bg-purple-950 border-purple-200">
        <CardContent className="p-4">
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span>Quantity:</span>
              <span>{quantity}</span>
            </div>
            <div className="flex justify-between">
              <span>Price per portion:</span>
              <span>{offer.price} credit</span>
            </div>
            <Separator />
            <div className="flex justify-between font-medium">
              <span>Total:</span>
              <span>{totalCredits} credits</span>
            </div>
            <div className="flex justify-between text-muted-foreground">
              <span>Your balance:</span>
              <span>{creditBalance} credits</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {!canAfford && (
        <Alert>
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            Insufficient credits. You need {totalCredits - creditBalance} more credits.
          </AlertDescription>
        </Alert>
      )}

      <div className="flex space-x-2">
        <Button variant="outline" onClick={onCancel} className="flex-1 bg-transparent">
          Cancel
        </Button>
        <Button
          onClick={() => onConfirm(quantity)}
          disabled={!canAfford}
          className="flex-1 bg-purple-600 hover:bg-purple-700"
        >
          Confirm Order
        </Button>
      </div>
    </div>
  )
}

function OrdersTab() {
  const [activeOrderTab, setActiveOrderTab] = useState("all")

  const orders: Order[] = [
    {
      id: "order-1",
      offerId: "offer-2",
      offerTitle: "Thai Green Curry",
      sellerId: "user-3",
      sellerName: "Mike K.",
      buyerId: "user-1",
      buyerName: "John Doe",
      quantity: 1,
      totalCredits: 1,
      status: "completed",
      orderDate: "2024-01-14T10:30:00Z",
      pickupDate: "2024-01-14",
      pickupTime: "12:30",
      pickupLocation: "Office Kitchen - 1st Floor",
      image: "/thai-green-curry.png",
    },
    {
      id: "order-2",
      offerId: "offer-1",
      offerTitle: "Homemade Pasta Salad",
      sellerId: "user-1",
      sellerName: "John Doe",
      buyerId: "user-4",
      buyerName: "Emma L.",
      quantity: 1,
      totalCredits: 1,
      status: "ready",
      orderDate: "2024-01-13T09:15:00Z",
      pickupDate: "2024-01-15",
      pickupTime: "13:00",
      pickupLocation: "Office Kitchen - 2nd Floor",
      image: "/colorful-pasta-salad.png",
    },
    {
      id: "order-3",
      offerId: "offer-3",
      offerTitle: "Vegan Buddha Bowl",
      sellerId: "user-4",
      sellerName: "Emma L.",
      buyerId: "user-1",
      buyerName: "John Doe",
      quantity: 1,
      totalCredits: 1,
      status: "confirmed",
      orderDate: "2024-01-15T11:45:00Z",
      pickupDate: "2024-01-15",
      pickupTime: "12:00",
      pickupLocation: "Office Kitchen - 3rd Floor",
      image: "/vegan-buddha-bowl.png",
    },
    {
      id: "order-4",
      offerId: "offer-4",
      offerTitle: "Chicken Caesar Salad",
      sellerId: "user-5",
      sellerName: "Alex R.",
      buyerId: "user-1",
      buyerName: "John Doe",
      quantity: 2,
      totalCredits: 2,
      status: "cancelled",
      orderDate: "2024-01-12T14:20:00Z",
      pickupDate: "2024-01-12",
      pickupTime: "13:30",
      pickupLocation: "Office Kitchen - 1st Floor",
      cancelReason: "Seller unavailable",
    },
  ]

  const filteredOrders = orders.filter((order) => {
    if (activeOrderTab === "all") return true
    if (activeOrderTab === "active") return ["pending", "confirmed", "ready"].includes(order.status)
    if (activeOrderTab === "completed") return order.status === "completed"
    if (activeOrderTab === "cancelled") return ["cancelled", "refunded"].includes(order.status)
    return true
  })

  return (
    <div className="p-4 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">My Orders</h1>
        <ThemeToggle />
      </div>

      <Tabs value={activeOrderTab} onValueChange={setActiveOrderTab}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="all">All</TabsTrigger>
          <TabsTrigger value="active">Active</TabsTrigger>
          <TabsTrigger value="completed">Completed</TabsTrigger>
          <TabsTrigger value="cancelled">Cancelled</TabsTrigger>
        </TabsList>

        <TabsContent value={activeOrderTab} className="space-y-4 mt-4">
          {filteredOrders.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center">
                <Package className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">No orders found</h3>
                <p className="text-muted-foreground">
                  {activeOrderTab === "all" ? "You haven't placed any orders yet" : `No ${activeOrderTab} orders`}
                </p>
              </CardContent>
            </Card>
          ) : (
            filteredOrders.map((order) => <OrderCard key={order.id} order={order} />)
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}

function OrderCard({ order }: { order: Order }) {
  const [showDetails, setShowDetails] = useState(false)
  const [showRatingDialog, setShowRatingDialog] = useState(false)

  return (
    <>
      <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => setShowDetails(true)}>
        <CardContent className="p-4">
          <div className="flex items-center space-x-4">
            {order.image && (
              <img
                src={order.image || "/placeholder.svg"}
                alt={order.offerTitle}
                className="w-16 h-16 object-cover rounded-lg"
              />
            )}
            <div className="flex-1 space-y-1">
              <div className="flex items-center justify-between">
                <h4 className="font-semibold">{order.offerTitle}</h4>
                <Badge className={getStatusColor(order.status)}>
                  <div className="flex items-center space-x-1">
                    {getStatusIcon(order.status)}
                    <span className="capitalize">{order.status}</span>
                  </div>
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground">by {order.sellerName}</p>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">
                  {new Date(order.orderDate).toLocaleDateString()} • {order.quantity} portion
                  {order.quantity > 1 ? "s" : ""}
                </span>
                <span className="font-medium">{order.totalCredits} credits</span>
              </div>
              <div className="flex items-center space-x-4 text-xs text-muted-foreground">
                <div className="flex items-center space-x-1">
                  <Clock className="h-3 w-3" />
                  <span>Pickup: {order.pickupTime}</span>
                </div>
                <div className="flex items-center space-x-1">
                  <MapPin className="h-3 w-3" />
                  <span>{order.pickupLocation}</span>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Dialog open={showDetails} onOpenChange={setShowDetails}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Order Details</DialogTitle>
            <DialogDescription>Order #{order.id}</DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            {order.image && (
              <div className="aspect-video bg-muted rounded-lg overflow-hidden">
                <img
                  src={order.image || "/placeholder.svg"}
                  alt={order.offerTitle}
                  className="w-full h-full object-cover"
                />
              </div>
            )}

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="font-semibold">{order.offerTitle}</h4>
                <Badge className={getStatusColor(order.status)}>
                  <div className="flex items-center space-x-1">
                    {getStatusIcon(order.status)}
                    <span className="capitalize">{order.status}</span>
                  </div>
                </Badge>
              </div>

              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-muted-foreground">Seller</p>
                  <p className="font-medium">{order.sellerName}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Quantity</p>
                  <p className="font-medium">
                    {order.quantity} portion{order.quantity > 1 ? "s" : ""}
                  </p>
                </div>
                <div>
                  <p className="text-muted-foreground">Total Cost</p>
                  <p className="font-medium">{order.totalCredits} credits</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Order Date</p>
                  <p className="font-medium">{new Date(order.orderDate).toLocaleDateString()}</p>
                </div>
              </div>

              <Separator />

              <div className="space-y-2">
                <h5 className="font-medium">Pickup Information</h5>
                <div className="text-sm space-y-1">
                  <div className="flex items-center space-x-2">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    <span>{new Date(order.pickupDate).toLocaleDateString()}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Clock className="h-4 w-4 text-muted-foreground" />
                    <span>{order.pickupTime}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <MapPin className="h-4 w-4 text-muted-foreground" />
                    <span>{order.pickupLocation}</span>
                  </div>
                </div>
              </div>

              {order.specialInstructions && (
                <>
                  <Separator />
                  <div>
                    <h5 className="font-medium mb-1">Special Instructions</h5>
                    <p className="text-sm text-muted-foreground">{order.specialInstructions}</p>
                  </div>
                </>
              )}

              {order.cancelReason && (
                <>
                  <Separator />
                  <div>
                    <h5 className="font-medium mb-1">Cancellation Reason</h5>
                    <p className="text-sm text-muted-foreground">{order.cancelReason}</p>
                  </div>
                </>
              )}
            </div>

            {order.status === "completed" && order.rating && (
              <>
                <Separator />
                <div>
                  <h5 className="font-medium mb-2">Your Review</h5>
                  <div className="flex items-center space-x-2 mb-2">
                    <div className="flex items-center">
                      {Array.from({ length: 5 }, (_, i) => (
                        <Star
                          key={i}
                          className={`h-4 w-4 ${
                            i < order.rating! ? "fill-yellow-400 text-yellow-400" : "text-gray-300"
                          }`}
                        />
                      ))}
                    </div>
                    <span className="text-sm text-muted-foreground">
                      Reviewed on {new Date(order.reviewDate!).toLocaleDateString()}
                    </span>
                  </div>
                  {order.review && <p className="text-sm text-muted-foreground">{order.review}</p>}
                </div>
              </>
            )}

            <div className="flex space-x-2">
              {order.status === "pending" && (
                <Button variant="outline" className="flex-1 bg-transparent">
                  Cancel Order
                </Button>
              )}
              {order.status === "ready" && (
                <Button className="flex-1 bg-green-600 hover:bg-green-700">Confirm Pickup</Button>
              )}
              {order.status === "completed" && !order.rating && (
                <Button
                  variant="outline"
                  className="flex-1 bg-transparent"
                  onClick={(e) => {
                    e.stopPropagation()
                    setShowRatingDialog(true)
                  }}
                >
                  Rate & Review
                </Button>
              )}
              {order.status === "completed" && order.rating && (
                <Button
                  variant="outline"
                  className="flex-1 bg-transparent"
                  onClick={(e) => {
                    e.stopPropagation()
                    setShowRatingDialog(true)
                  }}
                >
                  Edit Review
                </Button>
              )}
              <Button variant="outline" onClick={() => setShowDetails(false)}>
                Close
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={showRatingDialog} onOpenChange={setShowRatingDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{order.rating ? "Edit Your Review" : "Rate & Review"}</DialogTitle>
            <DialogDescription>How was your experience with {order.offerTitle}?</DialogDescription>
          </DialogHeader>
          <RatingForm
            order={order}
            onSubmit={() => {
              setShowRatingDialog(false)
              setShowDetails(false)
            }}
            onCancel={() => setShowRatingDialog(false)}
          />
        </DialogContent>
      </Dialog>
    </>
  )
}

function RatingForm({
  order,
  onSubmit,
  onCancel,
}: {
  order: Order
  onSubmit: () => void
  onCancel: () => void
}) {
  const [rating, setRating] = useState(order.rating || 0)
  const [review, setReview] = useState(order.review || "")
  const [hoveredRating, setHoveredRating] = useState(0)

  const handleSubmit = () => {
    if (rating === 0) {
      alert("Please select a rating")
      return
    }

    console.log("Submitting review:", { orderId: order.id, rating, review })

    order.rating = rating
    order.review = review
    order.reviewDate = new Date().toISOString().split("T")[0]

    onSubmit()
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center space-x-4">
        <img
          src={order.image || "/placeholder.svg"}
          alt={order.offerTitle}
          className="w-16 h-16 object-cover rounded-lg"
        />
        <div className="flex-1">
          <h4 className="font-semibold">{order.offerTitle}</h4>
          <p className="text-sm text-muted-foreground">by {order.sellerName}</p>
          <p className="text-sm text-muted-foreground">Ordered on {new Date(order.orderDate).toLocaleDateString()}</p>
        </div>
      </div>

      <div className="space-y-2">
        <Label>Rating *</Label>
        <div className="flex items-center space-x-1">
          {Array.from({ length: 5 }, (_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setRating(i + 1)}
              onMouseEnter={() => setHoveredRating(i + 1)}
              onMouseLeave={() => setHoveredRating(0)}
              className="p-1 hover:scale-110 transition-transform"
            >
              <Star
                className={`h-8 w-8 ${
                  i < (hoveredRating || rating)
                    ? "fill-yellow-400 text-yellow-400"
                    : "text-gray-300 hover:text-yellow-300"
                }`}
              />
            </button>
          ))}
          {rating > 0 && (
            <span className="ml-2 text-sm text-muted-foreground">
              {rating === 1 && "Poor"}
              {rating === 2 && "Fair"}
              {rating === 3 && "Good"}
              {rating === 4 && "Very Good"}
              {rating === 5 && "Excellent"}
            </span>
          )}
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="review">Review (Optional)</Label>
        <Textarea
          id="review"
          placeholder="Share your experience with this meal..."
          value={review}
          onChange={(e) => setReview(e.target.value)}
          rows={4}
          maxLength={500}
        />
        <div className="text-xs text-muted-foreground text-right">{review.length}/500 characters</div>
      </div>

      <Alert>
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>
          Your review will be visible to other users and help them make informed decisions.
        </AlertDescription>
      </Alert>

      <div className="flex space-x-2">
        <Button variant="outline" onClick={onCancel} className="flex-1 bg-transparent">
          Cancel
        </Button>
        <Button onClick={handleSubmit} className="flex-1 bg-purple-600 hover:bg-purple-700" disabled={rating === 0}>
          {order.rating ? "Update Review" : "Submit Review"}
        </Button>
      </div>
    </div>
  )
}

function CalendarTab() {
  const [selectedDate, setSelectedDate] = useState(new Date())
  const [showCreateDialog, setShowCreateDialog] = useState(false)

  const scheduledOffers = [
    {
      date: "2024-01-16",
      offers: [
        { id: "scheduled-1", title: "Mediterranean Quinoa Bowl", time: "12:00", quantity: 3 },
        { id: "scheduled-2", title: "Chicken Tikka Masala", time: "13:30", quantity: 2 },
      ],
    },
    {
      date: "2024-01-17",
      offers: [{ id: "scheduled-3", title: "Veggie Stir Fry", time: "12:30", quantity: 4 }],
    },
  ]

  const formatDate = (date: Date) => {
    return date.toISOString().split("T")[0]
  }

  const getOffersForDate = (date: string) => {
    return scheduledOffers.find((item) => item.date === date)?.offers || []
  }

  const selectedDateOffers = getOffersForDate(formatDate(selectedDate))

  return (
    <div className="p-4 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Calendar</h1>
        <Button onClick={() => setShowCreateDialog(true)} className="bg-purple-600 hover:bg-purple-700">
          Schedule Offer
        </Button>
      </div>

      <Card>
        <CardContent className="p-6">
          <div className="grid grid-cols-7 gap-2 mb-4">
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
              <div key={day} className="text-center text-sm font-medium text-muted-foreground p-2">
                {day}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-2">
            {Array.from({ length: 35 }, (_, i) => {
              const date = new Date(2024, 0, i - 6)
              const dateStr = formatDate(date)
              const hasOffers = getOffersForDate(dateStr).length > 0
              const isSelected = formatDate(selectedDate) === dateStr
              const isToday = formatDate(new Date()) === dateStr

              return (
                <button
                  key={i}
                  onClick={() => setSelectedDate(date)}
                  className={`
                    p-2 text-sm rounded-lg transition-colors relative
                    ${isSelected ? "bg-purple-600 text-white" : "hover:bg-muted"}
                    ${isToday && !isSelected ? "bg-purple-100 dark:bg-purple-900" : ""}
                  `}
                >
                  {date.getDate()}
                  {hasOffers && (
                    <div className="absolute bottom-1 left-1/2 transform -translate-x-1/2 w-1 h-1 bg-purple-500 rounded-full" />
                  )}
                </button>
              )
            })}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-6">
          <h3 className="font-semibold mb-4">
            Scheduled for{" "}
            {selectedDate.toLocaleDateString("en-US", {
              weekday: "long",
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </h3>

          {selectedDateOffers.length === 0 ? (
            <div className="text-center py-8">
              <Calendar className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <p className="text-muted-foreground">No offers scheduled for this date</p>
              <Button variant="outline" onClick={() => setShowCreateDialog(true)} className="mt-4">
                Schedule an Offer
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              {selectedDateOffers.map((offer) => (
                <Card key={offer.id} className="border-l-4 border-l-purple-500">
                  <CardContent className="p-4">
                    <div className="flex justify-between items-center">
                      <div>
                        <h4 className="font-medium">{offer.title}</h4>
                        <div className="flex items-center space-x-4 text-sm text-muted-foreground mt-1">
                          <div className="flex items-center space-x-1">
                            <Clock className="h-3 w-3" />
                            <span>{offer.time}</span>
                          </div>
                          <div className="flex items-center space-x-1">
                            <Package className="h-3 w-3" />
                            <span>{offer.quantity} portions</span>
                          </div>
                        </div>
                      </div>
                      <Button variant="outline" size="sm">
                        Edit
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Schedule New Offer</DialogTitle>
            <DialogDescription>Create a new lunchbox offer for {selectedDate.toLocaleDateString()}</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              This will open the full offer creation form with the selected date pre-filled.
            </p>
            <div className="flex space-x-2">
              <Button variant="outline" onClick={() => setShowCreateDialog(false)} className="flex-1">
                Cancel
              </Button>
              <Button
                onClick={() => {
                  setShowCreateDialog(false)
                }}
                className="flex-1 bg-purple-600 hover:bg-purple-700"
              >
                Create Offer
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}

function CreateTab() {
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    date: "",
    quantity: 1,
    availableFrom: "",
    availableTo: "",
    pickupLocation: "",
    ingredients: "",
    allergens: [] as string[],
    images: [] as string[],
  })
  const [currentStep, setCurrentStep] = useState(1)
  const [showSuccessDialog, setShowSuccessDialog] = useState(false)

  const allergenOptions: AllergenOption[] = [
    { id: "gluten", name: "Gluten", icon: "🌾" },
    { id: "dairy", name: "Dairy", icon: "🥛" },
    { id: "nuts", name: "Nuts", icon: "🥜" },
    { id: "eggs", name: "Eggs", icon: "🥚" },
    { id: "soy", name: "Soy", icon: "🫘" },
    { id: "fish", name: "Fish", icon: "🐟" },
    { id: "shellfish", name: "Shellfish", icon: "🦐" },
    { id: "sesame", name: "Sesame", icon: "🌰" },
  ]

  const handleAllergenToggle = (allergenId: string) => {
    setFormData((prev) => ({
      ...prev,
      allergens: prev.allergens.includes(allergenId)
        ? prev.allergens.filter((id) => id !== allergenId)
        : [...prev.allergens, allergenId],
    }))
  }

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files
    if (files) {
      // Simulate image upload - in real app would upload to storage
      const newImages = Array.from(files).map(
        (file, index) => `/placeholder.svg?height=200&width=300&query=${encodeURIComponent(file.name)}`,
      )
      setFormData((prev) => ({
        ...prev,
        images: [...prev.images, ...newImages].slice(0, 3), // Max 3 images
      }))
    }
  }

  const removeImage = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index),
    }))
  }

  const handleSubmit = () => {
    // Validate form
    if (
      !formData.title ||
      !formData.description ||
      !formData.date ||
      !formData.availableFrom ||
      !formData.availableTo ||
      !formData.pickupLocation
    ) {
      alert("Please fill in all required fields")
      return
    }

    // Simulate offer creation
    console.log("Creating offer:", formData)
    setShowSuccessDialog(true)

    // Reset form
    setFormData({
      title: "",
      description: "",
      date: "",
      quantity: 1,
      availableFrom: "",
      availableTo: "",
      pickupLocation: "",
      ingredients: "",
      allergens: [],
      images: [],
    })
    setCurrentStep(1)
  }

  const nextStep = () => {
    if (currentStep < 3) setCurrentStep(currentStep + 1)
  }

  const prevStep = () => {
    if (currentStep > 1) setCurrentStep(currentStep - 1)
  }

  return (
    <div className="p-4 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Create Offer</h1>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">Step {currentStep} of 3</div>
      </div>

      {/* Progress indicator */}
      <div className="flex items-center gap-2">
        {[1, 2, 3].map((step) => (
          <div key={step} className="flex items-center">
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                step <= currentStep ? "bg-purple-600 text-white" : "bg-gray-200 text-gray-600"
              }`}
            >
              {step}
            </div>
            {step < 3 && <div className={`w-12 h-1 mx-2 ${step < currentStep ? "bg-purple-600" : "bg-gray-200"}`} />}
          </div>
        ))}
      </div>

      <Card>
        <CardContent className="p-6">
          {currentStep === 1 && (
            <div className="space-y-6">
              <div className="text-center mb-6">
                <h2 className="text-xl font-semibold mb-2">Basic Information</h2>
                <p className="text-muted-foreground">Tell us about your delicious offer</p>
              </div>

              <div className="space-y-4">
                <div>
                  <Label htmlFor="title">Dish Title *</Label>
                  <Input
                    id="title"
                    placeholder="e.g., Homemade Thai Green Curry"
                    value={formData.title}
                    onChange={(e) => setFormData((prev) => ({ ...prev, title: e.target.value }))}
                    className="mt-1"
                  />
                </div>

                <div>
                  <Label htmlFor="description">Description *</Label>
                  <Textarea
                    id="description"
                    placeholder="Describe your dish, cooking method, and what makes it special..."
                    value={formData.description}
                    onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
                    className="mt-1 min-h-[100px]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="date">Available Date *</Label>
                    <Input
                      id="date"
                      type="date"
                      value={formData.date}
                      onChange={(e) => setFormData((prev) => ({ ...prev, date: e.target.value }))}
                      className="mt-1"
                      min={new Date().toISOString().split("T")[0]}
                    />
                  </div>
                  <div>
                    <Label htmlFor="quantity">Quantity Available *</Label>
                    <Input
                      id="quantity"
                      type="number"
                      min="1"
                      max="20"
                      value={formData.quantity}
                      onChange={(e) =>
                        setFormData((prev) => ({ ...prev, quantity: Number.parseInt(e.target.value) || 1 }))
                      }
                      className="mt-1"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {currentStep === 2 && (
            <div className="space-y-6">
              <div className="text-center mb-6">
                <h2 className="text-xl font-semibold mb-2">Photos & Details</h2>
                <p className="text-muted-foreground">Add photos and ingredient information</p>
              </div>

              <div className="space-y-4">
                <div>
                  <Label>Photos (up to 3)</Label>
                  <div className="mt-2">
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleImageUpload}
                      className="hidden"
                      id="image-upload"
                    />
                    <label
                      htmlFor="image-upload"
                      className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center cursor-pointer hover:border-purple-400 transition-colors"
                    >
                      <div className="space-y-2">
                        <Package className="mx-auto h-8 w-8 text-gray-400" />
                        <p className="text-sm text-gray-600">Click to upload photos</p>
                        <p className="text-xs text-gray-400">PNG, JPG up to 5MB each</p>
                      </div>
                    </label>
                  </div>

                  {formData.images.length > 0 && (
                    <div className="grid grid-cols-3 gap-2 mt-4">
                      {formData.images.map((image, index) => (
                        <div key={index} className="relative">
                          <img
                            src={image || "/placeholder.svg"}
                            alt={`Upload ${index + 1}`}
                            className="w-full h-24 object-cover rounded-lg"
                          />
                          <Button
                            size="sm"
                            variant="destructive"
                            className="absolute -top-2 -right-2 h-6 w-6 rounded-full p-0"
                            onClick={() => removeImage(index)}
                          >
                            ×
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div>
                  <Label htmlFor="ingredients">Ingredients</Label>
                  <Textarea
                    id="ingredients"
                    placeholder="List main ingredients (e.g., chicken, coconut milk, thai basil, jasmine rice...)"
                    value={formData.ingredients}
                    onChange={(e) => setFormData((prev) => ({ ...prev, ingredients: e.target.value }))}
                    className="mt-1"
                  />
                </div>

                <div>
                  <Label>Allergens & Dietary Information</Label>
                  <p className="text-sm text-muted-foreground mb-3">Select any allergens present in your dish</p>
                  <div className="grid grid-cols-2 gap-2">
                    {allergenOptions.map((allergen) => (
                      <div
                        key={allergen.id}
                        className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                          formData.allergens.includes(allergen.id)
                            ? "border-purple-500 bg-purple-50"
                            : "border-gray-200 hover:border-gray-300"
                        }`}
                        onClick={() => handleAllergenToggle(allergen.id)}
                      >
                        <span className="text-lg">{allergen.icon}</span>
                        <span className="text-sm font-medium">{allergen.name}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {currentStep === 3 && (
            <div className="space-y-6">
              <div className="text-center mb-6">
                <h2 className="text-xl font-semibold mb-2">Pickup Details</h2>
                <p className="text-muted-foreground">Set availability and pickup information</p>
              </div>

              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="availableFrom">Available From *</Label>
                    <Input
                      id="availableFrom"
                      type="time"
                      value={formData.availableFrom}
                      onChange={(e) => setFormData((prev) => ({ ...prev, availableFrom: e.target.value }))}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="availableTo">Available Until *</Label>
                    <Input
                      id="availableTo"
                      type="time"
                      value={formData.availableTo}
                      onChange={(e) => setFormData((prev) => ({ ...prev, availableTo: e.target.value }))}
                      className="mt-1"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="pickupLocation">Pickup Location *</Label>
                  <Select onValueChange={(value) => setFormData((prev) => ({ ...prev, pickupLocation: value }))}>
                    <SelectTrigger className="mt-1">
                      <SelectValue placeholder="Select pickup location" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="office-kitchen">Office Kitchen</SelectItem>
                      <SelectItem value="reception-desk">Reception Desk</SelectItem>
                      <SelectItem value="break-room">Break Room</SelectItem>
                      <SelectItem value="cafeteria">Cafeteria</SelectItem>
                      <SelectItem value="lobby">Lobby</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <Alert>
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>
                    Your offer will be visible to colleagues in your workspace once published. You'll earn 1 credit for
                    each portion sold plus any configured commission.
                  </AlertDescription>
                </Alert>

                {/* Summary */}
                <div className="bg-gray-50 rounded-lg p-4 space-y-2">
                  <h3 className="font-medium">Offer Summary</h3>
                  <div className="text-sm space-y-1">
                    <p>
                      <span className="font-medium">Dish:</span> {formData.title || "Not specified"}
                    </p>
                    <p>
                      <span className="font-medium">Date:</span> {formData.date || "Not specified"}
                    </p>
                    <p>
                      <span className="font-medium">Quantity:</span> {formData.quantity} portions
                    </p>
                    <p>
                      <span className="font-medium">Time:</span> {formData.availableFrom || "Not specified"} -{" "}
                      {formData.availableTo || "Not specified"}
                    </p>
                    <p>
                      <span className="font-medium">Location:</span> {formData.pickupLocation || "Not specified"}
                    </p>
                    <p>
                      <span className="font-medium">Allergens:</span>{" "}
                      {formData.allergens.length > 0 ? formData.allergens.join(", ") : "None specified"}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className="flex justify-between pt-6">
            <Button variant="outline" onClick={prevStep} disabled={currentStep === 1}>
              Previous
            </Button>

            {currentStep < 3 ? (
              <Button onClick={nextStep}>Next</Button>
            ) : (
              <Button onClick={handleSubmit} className="bg-purple-600 hover:bg-purple-700">
                Publish Offer
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Success Dialog */}
      <Dialog open={showSuccessDialog} onOpenChange={setShowSuccessDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-green-500" />
              Offer Published Successfully!
            </DialogTitle>
            <DialogDescription>
              Your lunchbox offer has been published and is now visible to your colleagues. You'll receive notifications
              when someone places an order.
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-end">
            <Button onClick={() => setShowSuccessDialog(false)}>Great!</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}

function ProfileTab({ user }: { user: User }) {
  const [activeProfileTab, setActiveProfileTab] = useState("overview")
  const [showEditDialog, setShowEditDialog] = useState(false)
  const [showSettingsDialog, setShowSettingsDialog] = useState(false)

  const profileStats = {
    creditBalance: 12,
    totalSpent: 45,
    totalEarned: 23,
    ordersPlaced: 15,
    ordersSold: 8,
    averageRating: 4.8,
    reviewsReceived: 12,
    joinDate: "2023-06-15",
    favoriteCategories: ["Thai", "Italian", "Vegan"],
  }

  const recentActivity = [
    {
      id: "activity-1",
      type: "order",
      description: "Ordered Thai Green Curry from Mike K.",
      date: "2024-01-14",
      amount: -1,
    },
    {
      id: "activity-2",
      type: "sale",
      description: "Sold Pasta Salad to Emma L.",
      date: "2024-01-13",
      amount: 1,
    },
    {
      id: "activity-3",
      type: "review",
      description: "Received 5-star review for Buddha Bowl",
      date: "2024-01-12",
      amount: 0,
    },
    {
      id: "activity-4",
      type: "credit",
      description: "Purchased 10 credits",
      date: "2024-01-10",
      amount: 10,
    },
  ]

  const achievements = [
    {
      id: "ach-1",
      title: "First Order",
      description: "Placed your first lunchbox order",
      icon: "🎯",
      earned: true,
      date: "2023-06-20",
    },
    {
      id: "ach-2",
      title: "Chef's Choice",
      description: "Received 10+ five-star reviews",
      icon: "👨‍🍳",
      earned: true,
      date: "2023-12-15",
    },
    {
      id: "ach-3",
      title: "Community Builder",
      description: "Invited 5+ colleagues to join",
      icon: "🤝",
      earned: false,
      date: null,
    },
    {
      id: "ach-4",
      title: "Foodie Explorer",
      description: "Tried 20+ different cuisines",
      icon: "🌍",
      earned: false,
      date: null,
    },
  ]

  return (
    <div className="p-4 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Profile</h1>
        <div className="flex space-x-2">
          <Button variant="outline" onClick={() => setShowSettingsDialog(true)}>
            Settings
          </Button>
          <Button onClick={() => setShowEditDialog(true)} className="bg-purple-600 hover:bg-purple-700">
            Edit Profile
          </Button>
        </div>
      </div>

      <Card>
        <CardContent className="p-6">
          <div className="flex items-center space-x-6">
            <div className="relative">
              <img
                src={user.image || "/placeholder.svg"}
                alt={user.name}
                className="w-24 h-24 object-cover rounded-full border-4 border-purple-100"
              />
              <div className="absolute -bottom-1 -right-1 bg-green-500 w-6 h-6 rounded-full border-2 border-white flex items-center justify-center">
                <CheckCircle className="h-3 w-3 text-white" />
              </div>
            </div>
            <div className="flex-1">
              <div className="flex items-center space-x-2 mb-2">
                <h2 className="text-2xl font-bold">{user.name}</h2>
                <Badge variant="secondary" className="bg-purple-100 text-purple-800">
                  Verified
                </Badge>
              </div>
              <p className="text-muted-foreground mb-1">{user.email}</p>
              <p className="text-sm text-muted-foreground mb-3">
                Member since{" "}
                {new Date(profileStats.joinDate).toLocaleDateString("en-US", {
                  month: "long",
                  year: "numeric",
                })}
              </p>
              <div className="flex items-center space-x-4 text-sm">
                <div className="flex items-center space-x-1">
                  <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                  <span className="font-medium">{profileStats.averageRating}</span>
                  <span className="text-muted-foreground">({profileStats.reviewsReceived} reviews)</span>
                </div>
                <div className="flex items-center space-x-1">
                  <Package className="h-4 w-4 text-muted-foreground" />
                  <span>{profileStats.ordersPlaced} orders placed</span>
                </div>
                <div className="flex items-center space-x-1">
                  <Utensils className="h-4 w-4 text-muted-foreground" />
                  <span>{profileStats.ordersSold} meals shared</span>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Tabs value={activeProfileTab} onValueChange={setActiveProfileTab}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="activity">Activity</TabsTrigger>
          <TabsTrigger value="achievements">Achievements</TabsTrigger>
          <TabsTrigger value="stats">Statistics</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6 mt-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-purple-600">{profileStats.creditBalance}</div>
                <div className="text-sm text-muted-foreground">Credits Available</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-green-600">{profileStats.totalEarned}</div>
                <div className="text-sm text-muted-foreground">Credits Earned</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-blue-600">{profileStats.ordersPlaced}</div>
                <div className="text-sm text-muted-foreground">Orders Placed</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-orange-600">{profileStats.ordersSold}</div>
                <div className="text-sm text-muted-foreground">Meals Shared</div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardContent className="p-6">
              <h3 className="font-semibold mb-4">Recent Activity</h3>
              <div className="space-y-3">
                {recentActivity.slice(0, 5).map((activity) => (
                  <div key={activity.id} className="flex items-center justify-between py-2">
                    <div className="flex items-center space-x-3">
                      <div
                        className={`w-2 h-2 rounded-full ${
                          activity.type === "order"
                            ? "bg-blue-500"
                            : activity.type === "sale"
                              ? "bg-green-500"
                              : activity.type === "review"
                                ? "bg-yellow-500"
                                : "bg-purple-500"
                        }`}
                      />
                      <div>
                        <p className="text-sm">{activity.description}</p>
                        <p className="text-xs text-muted-foreground">{new Date(activity.date).toLocaleDateString()}</p>
                      </div>
                    </div>
                    {activity.amount !== 0 && (
                      <Badge variant={activity.amount > 0 ? "default" : "secondary"}>
                        {activity.amount > 0 ? "+" : ""}
                        {activity.amount} credits
                      </Badge>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <h3 className="font-semibold mb-4">Favorite Cuisines</h3>
              <div className="flex flex-wrap gap-2">
                {profileStats.favoriteCategories.map((category) => (
                  <Badge key={category} variant="outline" className="bg-purple-50 border-purple-200">
                    {category}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="activity" className="space-y-4 mt-6">
          <Card>
            <CardContent className="p-6">
              <h3 className="font-semibold mb-4">All Activity</h3>
              <div className="space-y-4">
                {recentActivity.map((activity) => (
                  <div key={activity.id} className="flex items-center justify-between p-3 rounded-lg border">
                    <div className="flex items-center space-x-3">
                      <div
                        className={`w-3 h-3 rounded-full ${
                          activity.type === "order"
                            ? "bg-blue-500"
                            : activity.type === "sale"
                              ? "bg-green-500"
                              : activity.type === "review"
                                ? "bg-yellow-500"
                                : "bg-purple-500"
                        }`}
                      />
                      <div>
                        <p className="font-medium">{activity.description}</p>
                        <p className="text-sm text-muted-foreground">
                          {new Date(activity.date).toLocaleDateString("en-US", {
                            weekday: "long",
                            year: "numeric",
                            month: "long",
                            day: "numeric",
                          })}
                        </p>
                      </div>
                    </div>
                    {activity.amount !== 0 && (
                      <Badge variant={activity.amount > 0 ? "default" : "secondary"} className="ml-4">
                        {activity.amount > 0 ? "+" : ""}
                        {activity.amount} credits
                      </Badge>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="achievements" className="space-y-4 mt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {achievements.map((achievement) => (
              <Card
                key={achievement.id}
                className={`${
                  achievement.earned ? "border-green-200 bg-green-50 dark:bg-green-950" : "border-gray-200"
                }`}
              >
                <CardContent className="p-4">
                  <div className="flex items-center space-x-3">
                    <div className="text-2xl">{achievement.icon}</div>
                    <div className="flex-1">
                      <div className="flex items-center space-x-2">
                        <h4 className="font-semibold">{achievement.title}</h4>
                        {achievement.earned && <CheckCircle className="h-4 w-4 text-green-600" />}
                      </div>
                      <p className="text-sm text-muted-foreground mb-2">{achievement.description}</p>
                      {achievement.earned && achievement.date && (
                        <p className="text-xs text-green-600">
                          Earned on {new Date(achievement.date).toLocaleDateString()}
                        </p>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="stats" className="space-y-6 mt-6">
          <Card>
            <CardContent className="p-6">
              <h3 className="font-semibold mb-4">Credit Statistics</h3>
              <div className="grid grid-cols-3 gap-4 text-center">
                <div>
                  <div className="text-2xl font-bold text-purple-600">{profileStats.creditBalance}</div>
                  <div className="text-sm text-muted-foreground">Current Balance</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-green-600">{profileStats.totalEarned}</div>
                  <div className="text-sm text-muted-foreground">Total Earned</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-red-600">{profileStats.totalSpent}</div>
                  <div className="text-sm text-muted-foreground">Total Spent</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <h3 className="font-semibold mb-4">Order Statistics</h3>
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <h4 className="font-medium mb-2">As a Buyer</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span>Orders Placed:</span>
                      <span className="font-medium">{profileStats.ordersPlaced}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Credits Spent:</span>
                      <span className="font-medium">{profileStats.totalSpent}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Avg. Order Value:</span>
                      <span className="font-medium">
                        {(profileStats.totalSpent / profileStats.ordersPlaced).toFixed(1)} credits
                      </span>
                    </div>
                  </div>
                </div>
                <div>
                  <h4 className="font-medium mb-2">As a Seller</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span>Meals Sold:</span>
                      <span className="font-medium">{profileStats.ordersSold}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Credits Earned:</span>
                      <span className="font-medium">{profileStats.totalEarned}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Average Rating:</span>
                      <span className="font-medium flex items-center space-x-1">
                        <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                        <span>{profileStats.averageRating}</span>
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <h3 className="font-semibold mb-4">Monthly Activity</h3>
              <div className="h-32 bg-muted rounded-lg flex items-center justify-center">
                <p className="text-muted-foreground">Activity chart would go here</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Profile</DialogTitle>
            <DialogDescription>Update your profile information</DialogDescription>
          </DialogHeader>
          <EditProfileForm
            user={user}
            onSave={() => setShowEditDialog(false)}
            onCancel={() => setShowEditDialog(false)}
          />
        </DialogContent>
      </Dialog>

      <Dialog open={showSettingsDialog} onOpenChange={setShowSettingsDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Account Settings</DialogTitle>
            <DialogDescription>Manage your account preferences</DialogDescription>
          </DialogHeader>
          <SettingsForm onClose={() => setShowSettingsDialog(false)} />
        </DialogContent>
      </Dialog>
    </div>
  )
}

function EditProfileForm({
  user,
  onSave,
  onCancel,
}: {
  user: User
  onSave: () => void
  onCancel: () => void
}) {
  const [name, setName] = useState(user.name)
  const [email, setEmail] = useState(user.email)
  const [phone, setPhone] = useState(user.phone || "")
  const [bio, setBio] = useState(user.bio || "")

  const handleSave = () => {
    console.log("Saving profile:", { name, email, phone, bio })
    onSave()
  }

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="name">Full Name</Label>
        <Input id="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Enter your full name" />
      </div>

      <div className="space-y-2">
        <Label htmlFor="email">Email Address</Label>
        <Input
          id="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Enter your email"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="phone">Phone Number (Optional)</Label>
        <Input
          id="phone"
          type="tel"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="Enter your phone number"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="bio">Bio (Optional)</Label>
        <Textarea
          id="bio"
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          placeholder="Tell others about yourself..."
          rows={3}
          maxLength={200}
        />
        <div className="text-xs text-muted-foreground text-right">{bio.length}/200 characters</div>
      </div>

      <div className="flex space-x-2">
        <Button variant="outline" onClick={onCancel} className="flex-1 bg-transparent">
          Cancel
        </Button>
        <Button onClick={handleSave} className="flex-1 bg-purple-600 hover:bg-purple-700">
          Save Changes
        </Button>
      </div>
    </div>
  )
}

function SettingsForm({ onClose }: { onClose: () => void }) {
  const [notifications, setNotifications] = useState({
    orderUpdates: true,
    newOffers: true,
    reviews: true,
    marketing: false,
  })

  const [privacy, setPrivacy] = useState({
    showProfile: true,
    showActivity: false,
    showStats: true,
  })

  return (
    <div className="space-y-6">
      <div>
        <h4 className="font-medium mb-3">Notifications</h4>
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <Label htmlFor="order-updates">Order Updates</Label>
            <input
              id="order-updates"
              type="checkbox"
              checked={notifications.orderUpdates}
              onChange={(e) => setNotifications((prev) => ({ ...prev, orderUpdates: e.target.checked }))}
              className="rounded"
            />
          </div>
          <div className="flex items-center justify-between">
            <Label htmlFor="new-offers">New Offers</Label>
            <input
              id="new-offers"
              type="checkbox"
              checked={notifications.newOffers}
              onChange={(e) => setNotifications((prev) => ({ ...prev, newOffers: e.target.checked }))}
              className="rounded"
            />
          </div>
          <div className="flex items-center justify-between">
            <Label htmlFor="reviews">Reviews & Ratings</Label>
            <input
              id="reviews"
              type="checkbox"
              checked={notifications.reviews}
              onChange={(e) => setNotifications((prev) => ({ ...prev, reviews: e.target.checked }))}
              className="rounded"
            />
          </div>
          <div className="flex items-center justify-between">
            <Label htmlFor="marketing">Marketing Emails</Label>
            <input
              id="marketing"
              type="checkbox"
              checked={notifications.marketing}
              onChange={(e) => setNotifications((prev) => ({ ...prev, marketing: e.target.checked }))}
              className="rounded"
            />
          </div>
        </div>
      </div>

      <Separator />

      <div>
        <h4 className="font-medium mb-3">Privacy</h4>
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <Label htmlFor="show-profile">Show Profile to Others</Label>
            <input
              id="show-profile"
              type="checkbox"
              checked={privacy.showProfile}
              onChange={(e) => setPrivacy((prev) => ({ ...prev, showProfile: e.target.checked }))}
              className="rounded"
            />
          </div>
          <div className="flex items-center justify-between">
            <Label htmlFor="show-activity">Show Activity</Label>
            <input
              id="show-activity"
              type="checkbox"
              checked={privacy.showActivity}
              onChange={(e) => setPrivacy((prev) => ({ ...prev, showActivity: e.target.checked }))}
              className="rounded"
            />
          </div>
          <div className="flex items-center justify-between">
            <Label htmlFor="show-stats">Show Statistics</Label>
            <input
              id="show-stats"
              type="checkbox"
              checked={privacy.showStats}
              onChange={(e) => setPrivacy((prev) => ({ ...prev, showStats: e.target.checked }))}
              className="rounded"
            />
          </div>
        </div>
      </div>

      <Separator />

      <div className="space-y-2">
        <Button
          variant="outline"
          className="w-full bg-transparent"
          onClick={() => {
            console.log("Exporting data...")
          }}
        >
          Export My Data
        </Button>
        <Button
          variant="destructive"
          className="w-full"
          onClick={() => {
            console.log("Deleting account...")
          }}
        >
          Delete Account
        </Button>
      </div>

      <Button onClick={onClose} className="w-full bg-purple-600 hover:bg-purple-700">
        Close
      </Button>
    </div>
  )
}

export default function Page() {
  const [user, setUser] = useState<User>({
    id: "user-1",
    name: "John Doe",
    email: "john.doe@example.com",
    image: "/placeholder-avatar.jpg",
    phone: "+1 (555) 123-4567",
    bio: "Food enthusiast and home cook who loves sharing delicious meals with colleagues.",
    joinDate: "2023-06-15",
    totalOrders: 15,
    totalSales: 8,
    averageRating: 4.8,
    reviewCount: 12,
    workspace: "TechCorp Inc.",
  })

  return (
    <Tabs defaultValue="home">
      <TabsList className="grid w-full grid-cols-5">
        <TabsTrigger value="home">Home</TabsTrigger>
        <TabsTrigger value="orders">Orders</TabsTrigger>
        <TabsTrigger value="calendar">Calendar</TabsTrigger>
        <TabsTrigger value="create">Create</TabsTrigger>
        <TabsTrigger value="profile">Profile</TabsTrigger>
      </TabsList>
      <TabsContent value="home">
        <HomeTab />
      </TabsContent>
      <TabsContent value="orders">
        <OrdersTab />
      </TabsContent>
      <TabsContent value="calendar">
        <CalendarTab />
      </TabsContent>
      <TabsContent value="create">
        <CreateTab />
      </TabsContent>
      <TabsContent value="profile">
        <ProfileTab user={user} />
      </TabsContent>
    </Tabs>
  )
}
