# Visor Funnel Operativo · Live demo

Demo pública, **con datos ficticios**, de una herramienta interna que construí para **Platam Pay**, una fintech colombiana que financia maquinaria en cuotas para pequeños negocios: panaderías, confecciones, restaurantes, etc.

El visor sigue cada solicitud de crédito a través de 8 etapas, desde la aprobación hasta la cobranza, y **detecta automáticamente cuándo alguien se saltó un paso que protege el dinero**: por ejemplo, desembolsar sin la garantía mobiliaria firmada, o activar un crédito por una máquina que el cliente dice no haber recibido.

Cada vista de la demo trae una tarjeta **"Qué riesgo mitiga"** que explica el porqué de negocio.

## Qué hay en la demo

| Vista | Para qué sirve |
| --- | --- |
| **Inicio** | Conteo por etapa con un responsable por etapa, más los indicadores de riesgos, mora y desembolsos vencidos |
| **Funnel (8 etapas)** | Edición en línea, activación, marcar desembolso, WhatsApp prellenado al vendedor y checklist de entrega con evidencia |
| **Riesgos** | 7 reglas de detección de pasos saltados, ordenadas por severidad, con el toggle de legacy |
| **Stats** | Cartera por partner, filtro por fecha de desembolso y agrupación por alias |
| **Detalle** | Expediente completo: línea de tiempo con etapas saltadas, documentos, desembolso y pagos |

Las acciones **sí funcionan**:
- Al activar una solicitud se crea el préstamo y pasa a Desembolso.
- Al marcar el desembolso, el préstamo pasa a Cobranza.
- Al completar la data de máquina, la solicitud avanza de etapa.
- Los riesgos aparecen y desaparecen según el estado de cada solicitud.

Todo se guarda en el `localStorage` del navegador. "Reiniciar demo" restaura la data original.

## Arquitectura

**En producción:**

```
Google Sheets (fuente operativa) ⇄ sincronización (Apps Script cron + FastAPI) ⇄ Supabase (Postgres)
                                                                            │
                         Vistas SQL: v_etapa_activa · v_riesgos · v_stats_partner
                                                                            │
                     React + TypeScript (Vite, TanStack Query, Tailwind) ← FastAPI en Vercel
                                                                            │
                                Escrituras síncronas Supabase + Sheet · webhooks de Make
```

**En esta demo**, el backend se reemplaza por [`src/demo/`](src/demo):
- [`seed.ts`](src/demo/seed.ts) genera la data ficticia con una semilla fija. Las fechas se calculan relativas a hoy, así que la mora y los desembolsos vencidos siempre se ven al día.
- [`engine.ts`](src/demo/engine.ts) reimplementa regla por regla las vistas SQL y los servicios de escritura.
- [`mockServer.ts`](src/demo/mockServer.ts) expone las mismas rutas y los mismos payloads que la API real, con latencia simulada.

El frontend es el mismo de producción. El único punto de cambio es [`src/lib/api.ts`](src/lib/api.ts).

## Correr local

```bash
npm install
npm run dev
```

---

Todos los nombres, documentos, teléfonos, montos y documentos son ficticios. La marca Platam Pay se usa con fines de portafolio.
