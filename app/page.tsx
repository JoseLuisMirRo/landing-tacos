"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

const TACO_PRICE = 7
const EXTRAS = 15
const MAX_TACOS = 15

export default function Home() {
  const [name, setName] = useState("")
  const [tacoCount, setTacoCount] = useState(1)
  const [isLoading, setIsLoading] = useState(false)
  const [orderComplete, setOrderComplete] = useState(false)
  const [tacoCountError, setTacoCountError] = useState<string | null>(null)
  const [rateLimitError, setRateLimitError] = useState<string | null>(null)
  const [orderDetails, setOrderDetails] = useState<{
    name: string
    tacoCount: number
    totalPrice: number
  } | null>(null)

  const calculateTotal = (count: number) => {
    return count * TACO_PRICE + EXTRAS
  }

  const handleTacoCountChange = (value: string) => {
    const numValue = Number.parseInt(value) || 0
    
    if (numValue > MAX_TACOS) {
      setTacoCountError(`El máximo permitido es ${MAX_TACOS} tacos`)
      setTacoCount(MAX_TACOS)
    } else if (numValue < 1) {
      setTacoCountError(null)
      setTacoCount(1)
    } else {
      setTacoCountError(null)
      setTacoCount(numValue)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    // Validar antes de enviar
    if (tacoCount > MAX_TACOS) {
      setTacoCountError(`El máximo permitido es ${MAX_TACOS} tacos`)
      return
    }
    
    if (tacoCount < 1) {
      setTacoCountError("Debes pedir al menos 1 taco")
      return
    }
    
    setIsLoading(true)
    setTacoCountError(null)
    setRateLimitError(null)

    const totalPrice = calculateTotal(tacoCount)

    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: name.trim(),
          taco_count: tacoCount,
          total_price: totalPrice,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        // Manejar rate limiting
        if (response.status === 429) {
          setRateLimitError(data.message || "Has hecho demasiadas solicitudes. Por favor espera un momento.")
          return
        }
        
        // Otros errores
        throw new Error(data.message || data.error || "Error al crear el pedido")
      }

      setOrderDetails({
        name: name.trim(),
        tacoCount,
        totalPrice,
      })
      setOrderComplete(true)
    } catch (error) {
      console.error("Error creating order:", error)
      if (!rateLimitError) {
        alert(error instanceof Error ? error.message : "Hubo un error al crear tu pedido. Intenta de nuevo.")
      }
    } finally {
      setIsLoading(false)
    }
  }

  const handleNewOrder = () => {
    setOrderComplete(false)
    setOrderDetails(null)
    setName("")
    setTacoCount(1)
    setTacoCountError(null)
    setRateLimitError(null)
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
            <Button onClick={handleNewOrder} className="w-full bg-orange-600 hover:bg-orange-700">
              Nuevo Pedido
            </Button>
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
                ¿Cuántos tacos quieres? (Máximo {MAX_TACOS})
              </Label>
              <Input
                id="tacoCount"
                type="number"
                min="1"
                max={MAX_TACOS}
                required
                value={tacoCount}
                onChange={(e) => handleTacoCountChange(e.target.value)}
                className={`border-orange-200 focus:border-orange-400 ${
                  tacoCountError ? "border-red-500 focus:border-red-500" : ""
                }`}
              />
              {tacoCountError && (
                <p className="text-sm text-red-600">{tacoCountError}</p>
              )}
            </div>

            {rateLimitError && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <p className="text-sm text-red-600 font-medium">{rateLimitError}</p>
                <p className="text-xs text-red-500 mt-1">Solo puedes hacer 1 pedido por minuto.</p>
              </div>
            )}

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
              disabled={isLoading || tacoCount > MAX_TACOS || tacoCount < 1}
            >
              {isLoading ? "Procesando..." : "Confirmar Pedido"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
