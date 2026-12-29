# La maleta perfecta

App de lista de equipaje con clima real (Open-Meteo), varios destinos,
ítems manuales y exportación a texto/PDF.

## Opción rápida (sin instalar nada): Netlify Drop
1. Ve a https://app.netlify.com/drop
2. Arrastra la carpeta `dist/` (ya compilada, incluida en este zip) sobre la página.
3. En unos segundos te da una URL pública (tipo `algo.netlify.app`) ya funcionando,
   gratis, con HTTPS.

## Opción con tu propio repositorio (recomendada a largo plazo)
1. Sube la carpeta `maleta-app` (sin `node_modules`, no hace falta) a un repositorio
   nuevo en GitHub.
2. Entra en https://vercel.com o https://app.netlify.com, conecta tu cuenta de GitHub
   e importa ese repositorio.
3. Build command: `npm run build` — Output directory: `dist`.
4. Despliega. Cada vez que hagas `git push`, se actualiza sola. Gratis para uso personal.

## Desarrollo local
```
npm install
npm run dev
```

## Notas
- Usa las APIs gratuitas y sin clave de Open-Meteo (geocodificación, pronóstico
  y clima histórico), así que no hay que configurar ninguna API key.
- El pronóstico real solo está disponible ~16 días vista; para fechas más lejanas
  se usa la media de los últimos 3 años como estimación.
