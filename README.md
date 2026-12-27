# Nivel 0

Sitio público y app iPhone del canal Nivel 0: árbol de habilidades, inventario, episodios, trofeos, estadísticas, monedero y reglas. La app es el panel privado para administrar el árbol y planificar.

Cualquiera con el enlace puede ver el progreso. Solo el dueño puede editarlo.

## Edición web

En el pie de página, pulsa **Edición** e introduce la contraseña del dueño (`NIVEL0_ADMIN_PASSWORD`). La contraseña no forma parte de este repositorio.

## App iPhone

El código nativo está en `expo-app/` (Expo SDK 57, bundle `vc.bardok.nivel0`). La app habla con `https://nivel0.tv` y entra con Apple o Google. Face ID desbloquea la sesión. Abre en el árbol: alta, edición, orden y eras. El plan privado (herramientas, materiales, ideas y pasos) solo lo lee el dueño autenticado.

## Docker en el NAS

El contenedor de la app escucha en `0.0.0.0:3000`. Al arrancar aplica las migraciones y después sirve la web y la API. El build de la imagen no necesita base de datos ni secretos.

La app no guarda el progreso en un volumen propio. Usa un Postgres externo mediante `DATABASE_URL`. En Compose, ese Postgres sí persiste en el volumen `nivel0-pg`.

Variables del contenedor de la app:

| Variable | Obligatoria | Uso |
| --- | --- | --- |
| `DATABASE_URL` | Sí | Postgres, por ejemplo `postgres://nivel0:…@db:5432/nivel0` |
| `AUTH_SECRET` | Sí | Firma de las sesiones de la app |
| `NIVEL0_ADMIN_PASSWORD` | Para editar en la web | Contraseña del dueño |
| `ALLOWED_EMAILS` | Para entrar en la app | Emails autorizados, separados por comas. Si falta, el acceso de la app se cierra |
| `GOOGLE_IOS_CLIENT_ID` | No | Sin este valor el botón de Google no aparece |
| `PORT` | No | Por defecto `3000` |

```bash
docker compose up -d --build
```

El túnel de Cloudflare debe apuntar a `http://<nas>:3000`.

## Desarrollo

```bash
npm install
npm run dev
npm test
```

En local, si no hay `NIVEL0_ADMIN_PASSWORD`, el servidor crea `.local-admin-password`. Ese archivo, `.local-auth-secret`, `.pglite/` y cualquier `.env` están fuera de git.

La carpeta `expo-app/` no entra en el build, el lint ni la imagen Docker de Next.js.
