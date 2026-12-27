# Nivel 0

Sitio público de seguimiento del canal Nivel 0: árbol de habilidades, inventario, episodios, trofeos, estadísticas, monedero y reglas.

Cualquiera con el enlace puede ver el progreso. Solo el dueño puede editarlo.

## Edición

En el pie de página, pulsa **Edición** e introduce la contraseña del dueño. En la app publicada, esa contraseña se genera como el secreto `NIVEL0_ADMIN_PASSWORD` y se copia desde la tarjeta de secretos. Hasta que exista, la edición permanece bloqueada.

La contraseña no forma parte de este repositorio.

## Desarrollo

```bash
npm install
npm run dev
```

En local, si no hay `NIVEL0_ADMIN_PASSWORD`, el servidor crea `.local-admin-password`. Ese archivo, `.pglite/` y cualquier `.env` están fuera de git.
