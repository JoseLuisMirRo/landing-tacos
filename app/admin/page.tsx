"use client"

import { useEffect, useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import Link from "next/link"

type Order = {
  id: string
  name: string
  taco_count: number
  total_price: number
  paid: boolean
  created_at: string
}

export default function AdminPage() {
  const [orders, setOrders] = useState<Order[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [user, setUser] = useState<any>(null)

  useEffect(() => {
    const checkUser = async () => {
      const supabase = createClient()
      const {
        data: { user },
      } = await supabase.auth.getUser()
      setUser(user)
    }
    checkUser()
  }, [])

  useEffect(() => {
    const fetchOrders = async () => {
      const supabase = createClient()
      const { data, error } = await supabase.from("orders").select("*").order("created_at", { ascending: false })

      if (error) {
        console.error("Error fetching orders:", error)
        return
      }

      setOrders(data || [])
      setIsLoading(false)
    }

    fetchOrders()

    // Subscribe to changes in real-time
    const supabase = createClient()
    const channel = supabase
      .channel("orders_changes")
      .on("postgres_changes", { event: "*", schema: "public", table: "orders" }, () => {
        fetchOrders()
      })
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [])

  const handleLogout = async () => {
    const supabase = createClient()
    await supabase.auth.signOut()
    window.location.href = "/auth/login"
  }

  const togglePaid = async (orderId: string, currentPaidStatus: boolean) => {
    const supabase = createClient()
    const { error } = await supabase.from("orders").update({ paid: !currentPaidStatus }).eq("id", orderId)

    if (error) {
      console.error("Error updating order:", error)
      return
    }

    // Refetch orders after update
    const { data, error: fetchError } = await supabase
      .from("orders")
      .select("*")
      .order("created_at", { ascending: false })
    if (fetchError) {
      console.error("Error fetching orders after update:", fetchError)
      return
    }

    setOrders(data || [])
  }

  const deleteOrder = async (orderId: string) => {
    if (!confirm("¿Estás seguro de que quieres eliminar este pedido?")) {
      return
    }

    const supabase = createClient()
    const { error } = await supabase.from("orders").delete().eq("id", orderId)

    if (error) {
      console.error("Error deleting order:", error)
      return
    }

    // Refetch orders after deletion
    const { data, error: fetchError } = await supabase
      .from("orders")
      .select("*")
      .order("created_at", { ascending: false })
    if (fetchError) {
      console.error("Error fetching orders after deletion:", fetchError)
      return
    }

    setOrders(data || [])
  }

  const stats = {
    totalOrders: orders.length,
    totalTacos: orders.reduce((sum, order) => sum + order.taco_count, 0),
    totalRevenue: orders.reduce((sum, order) => sum + Number(order.total_price), 0),
    totalPaid: orders.filter((order) => order.paid).reduce((sum, order) => sum + Number(order.total_price), 0),
    totalPending: orders.filter((order) => !order.paid).reduce((sum, order) => sum + Number(order.total_price), 0),
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-amber-50 to-orange-100 flex items-center justify-center">
        <p className="text-lg text-orange-800">Cargando pedidos...</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-amber-50 to-orange-100 p-4 md:p-8">
      <div className="max-w-5xl mx-auto space-y-6">
        <Card className="border-orange-200 shadow-lg">
          <CardHeader className="text-center">
            <div className="text-5xl mb-2">🌮</div>
            <CardTitle className="text-3xl text-orange-800">Panel de Administración</CardTitle>
            <CardDescription className="text-base">
              {user && <span className="block mt-2">Administrador: {user.email}</span>}
              Control de pedidos y pagos del grupo
            </CardDescription>
          </CardHeader>
        </Card>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="border-orange-200">
            <CardHeader className="pb-3">
              <CardDescription>Total Pedidos</CardDescription>
              <CardTitle className="text-3xl text-orange-800">{stats.totalOrders}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600">{stats.totalTacos} tacos en total</p>
            </CardContent>
          </Card>

          <Card className="border-green-200">
            <CardHeader className="pb-3">
              <CardDescription>Total Pagado</CardDescription>
              <CardTitle className="text-3xl text-green-600">${stats.totalPaid.toFixed(2)}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600">MXN recibidos</p>
            </CardContent>
          </Card>

          <Card className="border-red-200">
            <CardHeader className="pb-3">
              <CardDescription>Pendiente</CardDescription>
              <CardTitle className="text-3xl text-red-600">${stats.totalPending.toFixed(2)}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600">MXN por cobrar</p>
            </CardContent>
          </Card>
        </div>

        {/* Orders List */}
        <Card className="border-orange-200">
          <CardHeader>
            <CardTitle className="text-xl text-orange-800">Lista de Pedidos</CardTitle>
            <CardDescription>
              {orders.length === 0 ? "No hay pedidos aún" : `${orders.length} pedido(s) registrado(s)`}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {orders.length === 0 ? (
              <p className="text-center text-gray-500 py-8">Aún no hay pedidos registrados</p>
            ) : (
              <div className="space-y-3">
                {orders.map((order) => (
                  <div
                    key={order.id}
                    className={`p-4 rounded-lg border-2 transition-colors ${
                      order.paid ? "bg-green-50 border-green-300" : "bg-white border-orange-200"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 space-y-2">
                        <div className="flex items-center gap-3">
                          <Checkbox
                            id={`paid-${order.id}`}
                            checked={order.paid}
                            onCheckedChange={() => togglePaid(order.id, order.paid)}
                            className="data-[state=checked]:bg-green-600"
                          />
                          <label htmlFor={`paid-${order.id}`} className="cursor-pointer">
                            <p className="font-bold text-lg text-gray-800">{order.name}</p>
                          </label>
                        </div>
                        <div className="ml-7 space-y-1">
                          <p className="text-sm text-gray-600">
                            <span className="font-medium">Tacos:</span> {order.taco_count}
                          </p>
                          <p className="text-sm text-gray-600">
                            <span className="font-medium">Total:</span> ${Number(order.total_price).toFixed(2)} MXN
                          </p>
                          <p className="text-xs text-gray-500">{new Date(order.created_at).toLocaleString("es-MX")}</p>
                        </div>
                      </div>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => deleteOrder(order.id)}
                        className="shrink-0"
                      >
                        Eliminar
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Navigation Buttons */}
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Button asChild className="bg-orange-600 hover:bg-orange-700">
            <Link href="/">Volver a hacer pedido</Link>
          </Button>
          <Button variant="destructive" onClick={handleLogout}>
            Cerrar Sesión
          </Button>
        </div>
      </div>
    </div>
  )
}
