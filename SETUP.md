# 🚀 Guía de Configuración - Taco Purchase Tracker

Esta guía te ayudará a configurar y ejecutar el proyecto desde cero.

## 📋 Requisitos Previos

### 1. **Node.js y pnpm**
- **Node.js**: Versión 18 o superior (recomendado: 20+)
- **pnpm**: Gestor de paquetes (ya está en uso según `pnpm-lock.yaml`)

Para instalar pnpm si no lo tienes:
```bash
npm install -g pnpm
```

### 2. **Cuenta de Supabase**
Necesitas crear un proyecto en [Supabase](https://supabase.com):
- Crear una cuenta gratuita
- Crear un nuevo proyecto
- Obtener las credenciales (URL y Anon Key)

### 3. **Base de datos configurada**
Ejecutar los scripts SQL en Supabase para crear la estructura necesaria.

---

## 🔧 Pasos de Instalación

### Paso 1: Instalar Dependencias

```bash
pnpm install
```

### Paso 2: Configurar Variables de Entorno

Crear un archivo `.env.local` en la raíz del proyecto con las siguientes variables:

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=tu_url_de_supabase_aqui
NEXT_PUBLIC_SUPABASE_ANON_KEY=tu_anon_key_de_supabase_aqui

# Opcional: URL de redirección para desarrollo
NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL=http://localhost:3000/admin
```

**¿Dónde encontrar estas credenciales?**
1. Ve a tu proyecto en [Supabase Dashboard](https://app.supabase.com)
2. Ve a **Settings** → **API**
3. Copia:
   - **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
   - **anon/public key** → `NEXT_PUBLIC_SUPABASE_ANON_KEY`

### Paso 3: Configurar la Base de Datos

Ejecuta los siguientes scripts SQL en el SQL Editor de Supabase:

1. **Crear tabla de pedidos** (`scripts/001_create_orders_table.sql`)
   - Abre el SQL Editor en Supabase
   - Pega el contenido del archivo `scripts/001_create_orders_table.sql`
   - Ejecuta el script

2. **Crear usuario administrador** (`scripts/002_create_admin_user.sql`)
   - ⚠️ **NOTA**: Este script requiere la extensión `pgcrypto` habilitada
   - Ve a **Database** → **Extensions** en Supabase
   - Busca y habilita la extensión `pgcrypto`
   - Luego ejecuta el script `002_create_admin_user.sql`

**Alternativa para crear el usuario admin:**
Si el script SQL no funciona, puedes crear el usuario manualmente:
1. Ve a **Authentication** → **Users** en Supabase
2. Haz clic en "Add user" → "Create new user"
3. Email: `tacosmaster@gmail.com`
4. Password: `tacosmaster`

### Paso 4: Verificar Middleware/Proxy

El proyecto ya tiene configurado el archivo `proxy.ts` que protege las rutas. En Next.js 16, se usa `proxy.ts` en lugar de `middleware.ts`. No necesitas hacer nada adicional aquí.

### Paso 5: Ejecutar el Proyecto

```bash
# Modo desarrollo
pnpm dev

# O para producción
pnpm build
pnpm start
```

El proyecto estará disponible en: `http://localhost:3000`

---

## 🗄️ Estructura de la Base de Datos

### Tabla `orders`
- `id` (UUID) - Identificador único
- `name` (text) - Nombre del cliente
- `taco_count` (integer) - Cantidad de tacos
- `total_price` (numeric) - Precio total
- `paid` (boolean) - Estado de pago
- `created_at` (timestamp) - Fecha de creación

### Usuario Administrador
- **Email**: `tacosmaster@gmail.com`
- **Password**: `tacosmaster`

---

## 🎯 URLs del Proyecto

- **Página principal**: `http://localhost:3000/`
- **Panel de administración**: `http://localhost:3000/admin`
- **Login**: `http://localhost:3000/auth/login`

---

## ⚠️ Problemas Comunes

### Error: "Missing environment variables"
- Verifica que el archivo `.env.local` existe y tiene todas las variables
- Reinicia el servidor de desarrollo después de crear/modificar `.env.local`

### Error: "Failed to fetch" o problemas de conexión a Supabase
- Verifica que las credenciales en `.env.local` son correctas
- Verifica que el proyecto de Supabase está activo
- Revisa la consola del navegador para más detalles

### Error al crear usuario admin
- Asegúrate de tener la extensión `pgcrypto` habilitada
- O crea el usuario manualmente desde el dashboard de Supabase

### El proxy no protege `/admin`
- Verifica que el archivo `proxy.ts` existe en la raíz del proyecto
- Reinicia el servidor de desarrollo

---

## 📝 Notas de Seguridad

⚠️ **IMPORTANTE**: Las políticas RLS actuales permiten acceso público completo. Para producción, deberías:
- Restringir las políticas RLS para solo permitir lectura/escritura a usuarios autenticados
- Usar roles específicos para el administrador

---

## 🚀 Despliegue

Para desplegar en producción:

1. **Vercel** (recomendado para Next.js):
   ```bash
   pnpm build
   vercel deploy
   ```

2. Configura las variables de entorno en tu plataforma de despliegue:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`

3. Actualiza la URL de redirección en Supabase:
   - Ve a **Authentication** → **URL Configuration**
   - Agrega tu URL de producción en "Redirect URLs"

---

## 📚 Recursos

- [Documentación de Next.js](https://nextjs.org/docs)
- [Documentación de Supabase](https://supabase.com/docs)
- [Documentación de shadcn/ui](https://ui.shadcn.com)

