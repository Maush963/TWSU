# Hostinger

## Cómo se despliega (por zip)

Hostinger no está conectado a GitHub. Un `git push` no despliega nada: lo que cuenta es el zip.

1. Corre `npm run build` para confirmar que compila.
2. Corre `npm run zip`. Crea `TWSU-hostinger.zip` en la carpeta de arriba de `TWSU` y reemplaza el anterior solo si el nuevo salió bien.
3. Sube ese zip en el panel de Hostinger (Web Apps con Node.js). Comando de build `npm run build`, de arranque `npm start`.
4. Las variables de entorno se cargan en el panel, nunca en el zip. El zip no lleva `.env.local`, `node_modules`, `.next` ni los originales de los globos (`scripts/data/globes-source`).
5. Después de cambiar una variable `NEXT_PUBLIC_*` hay que volver a compilar: se incrustan al compilar.
6. Cada cambio de código o de textos exige un zip nuevo. El contenido de Sanity no: se actualiza solo por el webhook.

Variables: `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_SANITY_PROJECT_ID`, `NEXT_PUBLIC_SANITY_DATASET`, `SANITY_API_READ_TOKEN`, `SANITY_REVALIDATE_SECRET`, `MAIL_API_KEY`, `MAIL_LIST_ID`, `MAIL_SERVER_PREFIX` (solo Mailchimp), `NEXT_PUBLIC_GOOGLE_TAG_ID` (admite varios IDs separados por coma: `GTM-…`, `G-…`, `AW-…`), `NEXT_PUBLIC_META_PIXEL_ID`, `NEXT_PUBLIC_TIKTOK_PIXEL_ID`. `/api/health` dice cuáles están cargadas.

Versión de Next.js al armar este documento: 16.5.0 (parche de seguridad sobre 16.4.3).

Notas de la prueba de humo (tarea 0.2). Se llenan al hacer el despliegue.

La prueba de humo se hizo en Vercel. Falta repetirla en Hostinger si el cliente va a alojar ahí.

- Versión de Node: v24.21.0 en Vercel (según `/api/health`)
- Dónde se configuran las variables: Vercel, proyecto → Settings → Environment Variables
- Duración de un despliegue: _pendiente_
- ¿Un push a `main` despliega solo?: sí en Vercel (el push de la Fase 1 lanzó un despliegue)

## URLs

- Sitio (Vercel, producción): https://twsu-two.vercel.app
- Studio: https://twsu.sanity.studio
- Proyecto Sanity: 9a1cr0st (dataset production)

## Webhook de Sanity (tarea 0.11)

El webhook ya está creado y probado contra https://twsu-two.vercel.app. Si el sitio cambia de dominio (por ejemplo a Hostinger), hay que actualizar la URL del webhook y el origen de CORS en sanity.io/manage → proyecto TWSU → API.

- Nombre: `Revalidar sitio`
- URL: `https://<dominio>/api/revalidate`
- Dataset: `production`
- Disparadores: create, update y delete
- Filtro: `_type in ["article", "place"]`
- Proyección: `{_type, "slug": slug.current}`
- Método HTTP: POST
- Borradores: desactivado (que no se dispare con borradores)
- Secret: el mismo valor de `SANITY_REVALIDATE_SECRET` en el entorno del sitio

Comportamiento: sin firma o con firma incorrecta responde 401; con firma válida pero sin `_type` de `article` o `place` responde 400; con todo correcto invalida la etiqueta y responde 200. Usa `revalidateTag(tipo, { expire: 0 })`, así la primera visita después de publicar ya ve el cambio.

Para comprobarlo: en el panel del webhook, la pestaña de intentos debe mostrar 200 al publicar un artículo.
