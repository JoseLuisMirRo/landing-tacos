import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

// Rate limiting: almacenamiento en memoria
// En producción, considera usar Redis o una tabla en Supabase
const rateLimitMap = new Map<string, number>()
const RATE_LIMIT_WINDOW = 60 * 1000 // 1 minuto en milisegundos

function getClientIdentifier(request: NextRequest): string {
  // Intentar obtener la IP del cliente
  const forwarded = request.headers.get("x-forwarded-for")
  const realIp = request.headers.get("x-real-ip")
  const ip = forwarded?.split(",")[0] || realIp || "unknown"
  
  // También considerar el User-Agent para más precisión
  const userAgent = request.headers.get("user-agent") || "unknown"
  
  return `${ip}-${userAgent}`
}

function checkRateLimit(identifier: string): { allowed: boolean; retryAfter: number | null } {
  const now = Date.now()
  const lastRequest = rateLimitMap.get(identifier)

  if (!lastRequest) {
    // Primera solicitud, permitir
    rateLimitMap.set(identifier, now)
    return { allowed: true, retryAfter: null }
  }

  const timeSinceLastRequest = now - lastRequest

  if (timeSinceLastRequest < RATE_LIMIT_WINDOW) {
    // Muy pronto, rechazar
    const retryAfter = Math.ceil((RATE_LIMIT_WINDOW - timeSinceLastRequest) / 1000) // segundos
    return { allowed: false, retryAfter }
  }

  // Ha pasado suficiente tiempo, permitir y actualizar timestamp
  rateLimitMap.set(identifier, now)
  
  // Limpiar entradas antiguas (más de 5 minutos) para evitar memory leak
  if (rateLimitMap.size > 1000) {
    for (const [key, timestamp] of rateLimitMap.entries()) {
      if (now - timestamp > 5 * 60 * 1000) {
        rateLimitMap.delete(key)
      }
    }
  }

  return { allowed: true, retryAfter: null }
}

export async function POST(request: NextRequest) {
  try {
    // Verificar rate limit
    const identifier = getClientIdentifier(request)
    const rateLimitCheck = checkRateLimit(identifier)

    if (!rateLimitCheck.allowed) {
      return NextResponse.json(
        {
          error: "Rate limit excedido",
          message: `Por favor espera ${rateLimitCheck.retryAfter} segundo(s) antes de hacer otro pedido.`,
          retryAfter: rateLimitCheck.retryAfter,
        },
        { status: 429 } // Too Many Requests
      )
    }

    // Obtener datos del body
    const body = await request.json()
    const { name, taco_count, total_price } = body

    // Validaciones básicas
    if (!name || typeof name !== "string" || name.trim().length === 0) {
      return NextResponse.json(
        { error: "El nombre es requerido" },
        { status: 400 }
      )
    }

    if (!taco_count || typeof taco_count !== "number" || taco_count < 1 || taco_count > 15) {
      return NextResponse.json(
        { error: "La cantidad de tacos debe estar entre 1 y 15" },
        { status: 400 }
      )
    }

    // Crear el pedido en Supabase
    const supabase = await createClient()
    const { data, error } = await supabase.from("orders").insert({
      name: name.trim(),
      taco_count,
      total_price,
      paid: false,
    }).select()

    if (error) {
      console.error("Error creating order:", error)
      return NextResponse.json(
        { error: "Error al crear el pedido", message: error.message },
        { status: 500 }
      )
    }

    return NextResponse.json(
      { success: true, data: data[0] },
      { status: 201 }
    )
  } catch (error) {
    console.error("Unexpected error:", error)
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    )
  }
}



