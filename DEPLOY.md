# 🚀 Guía de Despliegue en Vercel

Tu proyecto está listo para desplegarse en Vercel. Aquí tienes los pasos para hacerlo.

## 📋 Requisitos Previos

1. ✅ Cuenta en [Vercel](https://vercel.com) (gratis)
2. ✅ Cuenta en [Supabase](https://supabase.com) con proyecto configurado
3. ✅ Repositorio Git (GitHub, GitLab o Bitbucket) - **opcional pero recomendado**

---

## 🚀 Opción 1: Deploy desde GitHub (Recomendado)

### Paso 1: Sube tu código a GitHub

```bash
# Inicializa git si no lo has hecho
git init
git add .
git commit -m "Initial commit"

# Crea un repositorio en GitHub y conecta
git remote add origin https://github.com/tu-usuario/tu-repo.git
git push -u origin main
```

### Paso 2: Conecta con Vercel

1. Ve a [vercel.com](https://vercel.com) e inicia sesión
2. Haz clic en **"Add New Project"** o **"Import Project"**
3. Conecta tu cuenta de GitHub si es la primera vez
4. Selecciona tu repositorio `taco-purchase-tracker`
5. Vercel detectará automáticamente que es un proyecto Next.js

### Paso 3: Configura las Variables de Entorno

En la pantalla de configuración del proyecto, agrega estas variables:

```
NEXT_PUBLIC_SUPABASE_URL=https://tu-proyecto.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=tu_anon_key_aqui
```

**Importante**: 
- Reemplaza con tus valores reales de Supabase
- Estas son las mismas que usas en `.env.local` localmente

### Paso 4: Despliega

1. Haz clic en **"Deploy"**
2. Espera a que termine el build (2-3 minutos)
3. ¡Listo! Tu app estará disponible en `https://tu-proyecto.vercel.app`

---

## 🚀 Opción 2: Deploy Manual desde Terminal

### Paso 1: Instala Vercel CLI

```bash
npm install -g vercel
# o
pnpm install -g vercel
```

### Paso 2: Inicia sesión

```bash
vercel login
```

### Paso 3: Despliega

```bash
# En la raíz del proyecto
vercel

# Para producción
vercel --prod
```

Durante el proceso, Vercel te pedirá:
- Configurar el proyecto (confirma con Enter)
- Agregar variables de entorno (usa tus valores de Supabase)

---

## ⚙️ Configuración Post-Deploy

### 1. Configurar URL de Redirección en Supabase

Después del deploy, necesitas agregar la URL de producción en Supabase:

1. Ve a tu proyecto en [Supabase Dashboard](https://app.supabase.com)
2. Ve a **Authentication** → **URL Configuration**
3. En **Redirect URLs**, agrega:
   ```
   https://tu-proyecto.vercel.app/admin
   https://tu-proyecto.vercel.app/auth/callback
   ```
4. Guarda los cambios

### 2. Actualizar Variables de Entorno (si es necesario)

Si necesitas cambiar las variables después del deploy:

1. Ve a tu proyecto en [Vercel Dashboard](https://vercel.com/dashboard)
2. Ve a **Settings** → **Environment Variables**
3. Agrega o edita las variables necesarias
4. Haz un nuevo deploy o usa **Redeploy** para aplicar los cambios

---

## 🔧 Configuraciones Adicionales

### Build Command

Vercel detectará automáticamente:
- **Build Command**: `pnpm build` (o `npm run build`)
- **Output Directory**: `.next`
- **Install Command**: `pnpm install` (o `npm install`)

Si necesitas personalizar, puedes crear un archivo `vercel.json`:

```json
{
  "buildCommand": "pnpm build",
  "installCommand": "pnpm install",
  "framework": "nextjs"
}
```

### Dominio Personalizado

1. Ve a **Settings** → **Domains** en Vercel
2. Agrega tu dominio personalizado
3. Sigue las instrucciones para configurar DNS

---

## ⚠️ Consideraciones Importantes

### Rate Limiting en Memoria

El rate limiting actual usa almacenamiento en memoria, que:
- ✅ Funciona bien para deployments pequeños
- ⚠️ Se resetea en cada reinicio del servidor (serverless)
- ⚠️ No se comparte entre instancias

**Para producción a escala**, considera:
- Usar Redis (Upstash, Vercel KV)
- O almacenar rate limits en Supabase

### Variables de Entorno Sensibles

- ✅ Ya están en `.gitignore`
- ✅ Solo se configuran en Vercel Dashboard
- ⚠️ Nunca las subas al repositorio

### Build Errors

Si encuentras errores de build:
- Verifica que todas las variables de entorno estén configuradas
- Revisa los logs de build en Vercel Dashboard
- Prueba el build localmente: `pnpm build`

---

## 📊 Monitoreo

Vercel Analytics ya está incluido en tu proyecto:
- Se activa automáticamente en producción
- Ve métricas en **Analytics** en tu dashboard de Vercel

---

## 🔄 Deploy Automático

Con GitHub conectado:
- Cada push a `main` → deploy automático a producción
- Pull Requests → deploy de preview automático

---

## 🆘 Troubleshooting

### Error: "Missing environment variables"
- Ve a **Settings** → **Environment Variables** en Vercel
- Verifica que todas las variables estén configuradas
- Haz un nuevo deploy después de agregar variables

### Error: "Failed to fetch" en producción
- Verifica que las variables de entorno en Vercel sean correctas
- Verifica que la URL de redirección esté configurada en Supabase
- Revisa la consola del navegador para más detalles

### El rate limiting no funciona bien
- Normal en serverless: cada instancia tiene su propio Map
- Considera usar Redis para producción

---

## ✅ Checklist de Deploy

- [ ] Código subido a Git
- [ ] Repositorio conectado a Vercel (o CLI configurado)
- [ ] Variables de entorno configuradas en Vercel
- [ ] Build exitoso
- [ ] URL de redirección configurada en Supabase
- [ ] App funcionando en producción
- [ ] Login funcionando
- [ ] Creación de pedidos funcionando

---

¡Listo! Tu app debería estar funcionando en Vercel 🎉

