"use client"

import { useState } from "react"
import { MapPin, CheckCircle2 } from "lucide-react"

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"

import {
  RouteMapVisualization,
  generateRoutesForTrip,
} from "@/components/route-map-visualization"

/* 🇮🇳 SAVED ROUTES */
const savedRoutes = [
  { name: "Ramapuram → Tambaram", distance: "29 km", time: "25 min", cost: "₹110", battery: "-8%" },
  { name: "Porur → Panimalar College", distance: "10 km", time: "14 min", cost: "₹40", battery: "-3%" },
  { name: "Nungambakkam → Kilambakkam", distance: "71 km", time: "55 min", cost: "₹260", battery: "-18%" },
]

/* 🔴 Risk bar component */
function RiskBar({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className="flex flex-col gap-1 text-[11px]">
      <div className="flex justify-between">
        <span>{label}</span>
        <span>{value}%</span>
      </div>
      <div className="h-2 w-full rounded bg-muted overflow-hidden">
        <div className="h-full rounded" style={{ width: `${value}%`, background: color }} />
      </div>
    </div>
  )
}

export function RoutePlannerView() {
  const [from, setFrom] = useState("")
  const [to, setTo] = useState("")
  const [routes, setRoutes] = useState<any[] | null>(null)
  const [selectedRoute, setSelectedRoute] = useState<number | null>(null)
  const [isAnimating, setIsAnimating] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  function handleOptimize() {
    if (!from.trim() || !to.trim()) return

    setIsLoading(true)
    setRoutes(null)
    setSelectedRoute(null)

    setTimeout(() => {
      const generated = generateRoutesForTrip(from.trim(), to.trim())

      // 🔥 Dynamic risk generation based on route properties
      const scored = generated.map((r, i) => {
        const timeNum = parseFloat(r.time.replace(/[^0-9.]/g, "")) || 30
        const batteryNum = Math.abs(parseFloat(r.batteryImpact.replace(/[^0-9.]/g, ""))) || 5

        const pothole = Math.min(90, Math.round((timeNum * 1.2 + i * 13) % 80))
        const accident = Math.min(90, Math.round((batteryNum * 6 + i * 17) % 70))
        const roadwork = Math.min(90, Math.round((timeNum * 0.8 + batteryNum * 4 + i * 9) % 75))

        const avg = Math.round((pothole + accident + roadwork) / 3)

        return {
          ...r,
          pothole,
          accident,
          roadwork,
          score: 100 - avg,
          cost: `₹${Math.round(
            parseFloat(r.cost.replace(/[^0-9.]/g, "")) * 83
          )}`,
        }
      })

      setRoutes(scored)
      setIsAnimating(true)
      setIsLoading(false)

      setTimeout(() => {
        setIsAnimating(false)
        setSelectedRoute(0)
      }, 1200)
    }, 700)
  }

  return (
    <div className="flex flex-col gap-6">

      {/* HEADER */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Route Planner
        </h1>
        <p className="text-sm text-muted-foreground">
          AI-powered routing with predictive road risk analytics
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-5">

        {/* LEFT SIDE */}
        <div className="flex flex-col gap-4 lg:col-span-3">

          {/* INPUT */}
          <Card>
            <CardHeader>
              <CardTitle>Plan New Route</CardTitle>
              <CardDescription>Enter start and destination</CardDescription>
            </CardHeader>

            <CardContent className="flex flex-col gap-4">
              <div className="grid gap-4 sm:grid-cols-[1fr_1fr_auto]">
                <div>
                  <Label>From</Label>
                  <Input value={from} onChange={e => setFrom(e.target.value)} />
                </div>

                <div>
                  <Label>To</Label>
                  <Input value={to} onChange={e => setTo(e.target.value)} />
                </div>

                <div className="flex items-end">
                  <Button onClick={handleOptimize} disabled={isLoading || !from || !to}>
                    {isLoading ? "Optimizing..." : "Optimize Route"}
                  </Button>
                </div>
              </div>

              {routes ? (
                <RouteMapVisualization
                  routes={routes}
                  selectedRoute={selectedRoute}
                  onSelectRoute={setSelectedRoute}
                  isAnimating={isAnimating}
                />
              ) : (
                <div className="flex h-56 items-center justify-center rounded-xl border">
                  <MapPin className="h-8 w-8 opacity-50" />
                </div>
              )}
            </CardContent>
          </Card>

          {/* ROUTE CARDS */}
          {routes && (
            <div className="grid gap-3 sm:grid-cols-3">
              {routes.map((route, i) => (
                <button
                  key={i}
                  onClick={() => setSelectedRoute(i)}
                  className={`relative rounded-xl border p-4 text-left ${
                    selectedRoute === i ? "border-primary bg-primary/10" : "border-border"
                  }`}
                >
                  <div className="flex justify-between">
                    <p className="font-semibold">{route.name}</p>
                    <Badge>{route.score}/100</Badge>
                  </div>

                  <div className="mt-3 flex flex-col gap-1 text-xs">
                    <span>⏱ {route.time}</span>
                    <span>💰 {route.cost}</span>
                    <span>🔋 {route.batteryImpact}</span>
                  </div>

                  {/* 🔴 RISK BARS */}
                  <div className="mt-4 flex flex-col gap-2">
                    <RiskBar label="Pothole Risk" value={route.pothole} color="#f97316" />
                    <RiskBar label="Accident Risk" value={route.accident} color="#ef4444" />
                    <RiskBar label="Roadwork Risk" value={route.roadwork} color="#eab308" />
                  </div>

                  {selectedRoute === i && (
                    <div className="mt-2 text-xs text-primary flex items-center gap-1">
                      <CheckCircle2 className="h-3 w-3" /> Selected
                    </div>
                  )}
                </button>
              ))}
            </div>
          )}

        </div>

        {/* RIGHT SIDE SAVED ROUTES */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Saved Routes</CardTitle>
            <CardDescription>Frequently used routes</CardDescription>
          </CardHeader>

          <CardContent className="flex flex-col gap-3">
            {savedRoutes.map(route => (
              <div key={route.name} className="rounded-lg border p-4">
                <div className="flex justify-between">
                  <span className="font-medium">{route.name}</span>
                  <Badge>Optimized</Badge>
                </div>

                <div className="mt-2 grid grid-cols-2 gap-2 text-xs text-muted-foreground">
                  <span>⏱ {route.time}</span>
                  <span>💰 {route.cost}</span>
                  <span>📍 {route.distance}</span>
                  <span>🔋 {route.battery}</span>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

      </div>
    </div>
  )
}