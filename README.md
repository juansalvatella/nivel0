# Nivel 0

Sitio público y app iPhone del canal Nivel 0: árbol de habilidades, inventario, episodios, trofeos, estadísticas, monedero y reglas.

Cualquiera con el enlace puede ver el progreso. Solo el dueño puede editarlo.

## Edición web

En el pie de página, pulsa **Edición** e introduce la contraseña del dueño (`NIVEL0_ADMIN_PASSWORD`). La contraseña no forma parte de este repositorio.

## App iPhone

El código nativo está en `expo-app/` (Expo SDK 57, bundle `vc.bardok.nivel0`). La app habla con `https://nivel0.tv` y entra con Apple o Google. Face ID desbloquea la sesión.

Variables del servidor:

| Variable | Uso |
| --- | --- |
| `DATABASE_URL` | Postgres |
| `NIVEL0_ADMIN_PASSWORD` | Edición web |
| `ALLOWED_EMAILS` | Emails autorizados en la app. Si falta, el acceso de la app se cierra |
| `AUTH_SECRET` | Firma de las sesiones de la app |
| `GOOGLE_IOS_CLIENT_ID` | Opcional. Sin este valor el botón de Google no aparece |

## Docker

```bash
docker build -t nivel0 .
docker run --env-file .env -p 3000:3000 nivel0
```

El contenedor aplica las migraciones al arrancar y luego sirve la web y la API.

## Desarrollo

```bash
npm install
npm run dev
npm test
```

En local, si no hay `NIVEL0_ADMIN_PASSWORD`, el servidor crea `.local-admin-password`. Ese archivo, `.local-auth-secret`, `.pglite/` y cualquier `.env` están fuera de git.

La carpeta `expo-app/` no entra en el build, el lint ni la imagen Docker de Next.js.
