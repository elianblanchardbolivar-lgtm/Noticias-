# Cómo poner tu web en internet (gratis)

## 1. Publicar
1. Crea una cuenta en github.com y activa la verificación en dos pasos.
2. Crea un repositorio **público** llamado `noticias`.
3. Sube TODO el contenido de esta carpeta (incluida la carpeta oculta `.github`). En computadora es más fácil: "Add file" → "Upload files" y arrastra todo. Si `.github` no sube, crea con "Create new file" el archivo `.github/workflows/actualizar.yml` y pega su contenido.
4. Settings → Pages → Source: **GitHub Actions**.
5. Settings → Actions → General → Workflow permissions: **Read and write**.
6. Actions → "Actualizar noticias y publicar" → **Run workflow**.
7. Tu web queda en `https://TU-USUARIO.github.io/Noticias-/`. Se actualiza sola más o menos cada 30 minutos (GitHub a veces se retrasa).

## 2. Cobrar en Binance (edita site/config.json)
- `pay_id`: tu Binance Pay ID (app Binance → Pay → Recibir).
- `qr`: sube la imagen de tu QR a `site/qr.png` y escribe `"qr.png"`.
- `usdt_direccion` y `usdt_red`: opcional. Copia ambos desde Binance → Depositar → USDT.

## 3. Publicidad
- **A-ADS** (paga en cripto): crea una unidad en a-ads.com, pon su número en `aads_unidad` y tu dirección de depósito BTC de Binance como dirección de retiro. Revisa su mínimo de retiro.
- **Google AdSense**: NO paga a Binance; paga por los métodos que ofrezca tu cuenta según tu país. Pide dominio propio y contenido original. Si te aprueban, llena `adsense_cliente` (ca-pub-…) y `adsense_slot`, y crea `site/ads.txt` con la línea que te dé Google.

## 4. Tus notas propias (site/editorial.json)
    [{"idioma":"es","titulo":"Lo más importante de hoy","texto":"Tu comentario…"}]

## 5. Dominio propio (opcional)
Cómpralo en un registrador (Namecheap, Porkbun, Cloudflare…), y ponlo en Settings → Pages → Custom domain siguiendo las instrucciones de GitHub. Activa "Enforce HTTPS".

## 6. App
La web ya es instalable (PWA). Android/Chrome: botón "Instalar app". iPhone/Safari: Compartir → Agregar a inicio.

## Cambiar fuentes
Edita scripts/feeds.json. Revisa las condiciones de cada medio: varios limitan el uso comercial de sus feeds.
