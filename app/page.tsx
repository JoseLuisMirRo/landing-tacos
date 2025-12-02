"use client"

import type React from "react"

import { useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import Link from "next/link"

const TACO_PRICE = 7
const EXTRAS = 15

export default function Home() {
  const [name, setName] = useState("")
  const [tacoCount, setTacoCount] = useState(1)
  const [isLoading, setIsLoading] = useState(false)
  const [orderComplete, setOrderComplete] = useState(false)
  const [orderDetails, setOrderDetails] = useState<{
    name: string
    tacoCount: number
    totalPrice: number
  } | null>(null)

  const calculateTotal = (count: number) => {
    return count * TACO_PRICE + EXTRAS
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    const totalPrice = calculateTotal(tacoCount)
    const supabase = createClient()

    try {
      const { error } = await supabase.from("orders").insert({
        name,
        taco_count: tacoCount,
        total_price: totalPrice,
        paid: false,
      })

      if (error) throw error

      setOrderDetails({
        name,
        tacoCount,
        totalPrice,
      })
      setOrderComplete(true)
    } catch (error) {
      console.error("Error creating order:", error)
      alert("Hubo un error al crear tu pedido. Intenta de nuevo.")
    } finally {
      setIsLoading(false)
    }
  }

  const handleNewOrder = () => {
    setOrderComplete(false)
    setOrderDetails(null)
    setName("")
    setTacoCount(1)
  }

  if (orderComplete && orderDetails) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-amber-50 to-orange-100 flex items-center justify-center p-4">
        <Card className="w-full max-w-md border-orange-200 shadow-lg">
          <CardHeader className="text-center space-y-2">
            <div className="text-6xl mb-2">🌮</div>
            <CardTitle className="text-3xl text-orange-800">¡Pedido Confirmado!</CardTitle>
            <CardDescription className="text-base">Tu orden ha sido registrada exitosamente</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="bg-orange-50 p-6 rounded-lg space-y-3 border border-orange-200">
              <div className="flex justify-between items-center pb-2 border-b border-orange-200">
                <span className="font-medium text-gray-700">Nombre:</span>
                <span className="text-lg font-bold text-orange-800">{orderDetails.name}</span>
              </div>
              <div className="flex justify-between items-center pb-2 border-b border-orange-200">
                <span className="font-medium text-gray-700">Cantidad de tacos:</span>
                <span className="text-lg font-bold text-orange-800">{orderDetails.tacoCount}</span>
              </div>
              <div className="flex justify-between items-center pb-2 border-b border-orange-200">
                <span className="font-medium text-gray-700">Precio tacos:</span>
                <span className="text-lg text-gray-800">${orderDetails.tacoCount * TACO_PRICE} MXN</span>
              </div>
              <div className="flex justify-between items-center pb-2 border-b border-orange-200">
                <span className="font-medium text-gray-700">Refresco y vasos:</span>
                <span className="text-lg text-gray-800">${EXTRAS} MXN</span>
              </div>
              <div className="flex justify-between items-center pt-2">
                <span className="text-xl font-bold text-orange-900">TOTAL A PAGAR:</span>
                <span className="text-2xl font-bold text-orange-600">${orderDetails.totalPrice} MXN</span>
              </div>
            </div>
            <div className="flex gap-2">
              <Button onClick={handleNewOrder} className="flex-1 bg-orange-600 hover:bg-orange-700">
                Nuevo Pedido
              </Button>
              <Button
                asChild
                variant="outline"
                className="flex-1 border-orange-600 text-orange-600 hover:bg-orange-50 bg-transparent"
              >
                <Link href="/admin">Ver Todos</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-amber-50 to-orange-100 flex items-center justify-center p-4">
      <Card className="w-full max-w-md border-orange-200 shadow-lg">
        <CardHeader className="text-center space-y-2">
          <div className="text-6xl mb-2">🌮</div>
          <CardTitle className="text-3xl text-orange-800">Tacos de Canasta</CardTitle>
          <CardDescription className="text-base">Haz tu pedido para el grupo</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="name" className="text-gray-700 font-medium">
                Tu nombre
              </Label>
              <Input
                id="name"
                type="text"
                placeholder="Escribe tu nombre"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="border-orange-200 focus:border-orange-400"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="tacoCount" className="text-gray-700 font-medium">
                ¿Cuántos tacos quieres?
              </Label>
              <Input
                id="tacoCount"
                type="number"
                min="1"
                max="50"
                required
                value={tacoCount}
                onChange={(e) => setTacoCount(Number.parseInt(e.target.value) || 1)}
                className="border-orange-200 focus:border-orange-400"
              />
            </div>

            <div className="bg-orange-50 p-4 rounded-lg space-y-2 border border-orange-200">
              <div className="flex justify-between text-sm text-gray-700">
                <span>Precio por taco:</span>
                <span className="font-medium">${TACO_PRICE} MXN</span>
              </div>
              <div className="flex justify-between text-sm text-gray-700">
                <span>Subtotal ({tacoCount} tacos):</span>
                <span className="font-medium">${tacoCount * TACO_PRICE} MXN</span>
              </div>
              <div className="flex justify-between text-sm text-gray-700">
                <span>Refresco y vasos:</span>
                <span className="font-medium">+${EXTRAS} MXN</span>
              </div>
              <div className="border-t border-orange-300 pt-2 mt-2">
                <div className="flex justify-between text-lg font-bold text-orange-800">
                  <span>Total a pagar:</span>
                  <span>${calculateTotal(tacoCount)} MXN</span>
                </div>
              </div>
            </div>

            <Button
              type="submit"
              className="w-full bg-orange-600 hover:bg-orange-700 text-lg h-12"
              disabled={isLoading}
            >
              {isLoading ? "Procesando..." : "Confirmar Pedido"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
