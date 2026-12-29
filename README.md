# Vota la frase
React + TypeScript + Vite, Supabase (Postgres, Auth, Realtime) y Vercel.

## Decisiones y estructura
- `src/config`: frases y textos. `src/pages`: participante, admin, resultados. `src/lib`: conexión, sincronización, ranking.
- CSS propio en lugar de Tailwind (menos configuración). Panel en `/?admin`.
- Participantes con sesión anónima de Supabase; votos solo mediante funciones SQL validadas. Voto y reacción comparten la tabla `answers`.
- "Conectados" usa Presence (orientativo). Si se vuelve a una frase anterior, se reabre su votación.

## A. Preparar el ordenador
1. Instala Node.js LTS (https://nodejs.org) y Git (https://git-scm.com). Comprueba con `node -v` y `git --version`.
2. Crea una cuenta en https://github.com.
3. Descomprime el ZIP, abre una terminal en la carpeta y ejecuta `npm install`.

## B. Supabase
1. En https://supabase.com crea una cuenta y **New project** (plan Free).
2. **SQL Editor > New query**: pega todo `supabase/schema.sql` y pulsa **Run**. Esto crea tablas, políticas RLS y activa Realtime (se ejecuta una sola vez).
3. **Authentication > Sign In / Providers**: activa **Allow anonymous sign-ins**.
4. **Authentication > Users > Add user**: crea tu correo y contraseña (marca Auto Confirm).
5. En SQL Editor, con tu correo:
   `insert into admins select id from auth.users where email='tu@correo.com';`
6. En **Project Settings > API Keys** (o botón **Connect**) copia la Project URL y la clave publishable o anon. **Nunca** uses la secret / service_role.
7. Copia `.env.example` como `.env` y rellénalo. En local deja `VITE_PUBLIC_URL=` vacío.
8. `npm run dev`. Participante: http://localhost:5173. Admin: http://localhost:5173/?admin

## C. Publicar en Vercel
1. En GitHub: **New repository** (vacío). Después:
```
git init
git add .
git commit -m "Primera versión"
git branch -M main
git remote add origin https://github.com/TU_USUARIO/TU_REPO.git
git push -u origin main
```
2. En https://vercel.com entra con GitHub, **Add New > Project** e importa el repositorio (preset Vite).
3. En **Environment Variables** añade las tres de `.env.example`. Pulsa **Deploy**.
4. Copia el dominio de producción, ponlo en `VITE_PUBLIC_URL` (**Settings > Environment Variables**) y haz **Redeploy** en Deployments.

## D. QR
Abre `https://tu-app.vercel.app/?admin`, pulsa **Descargar QR** e imprímelo o proyéctalo. Escanéalo con datos móviles: debe abrir la app sin pedir cuenta de Vercel (usa el dominio de producción, no uno de vista previa).

## Prueba antes del evento
Con el admin en el ordenador y dos móviles: iniciar, votar y cambiar el voto, reaccionar, avanzar, retroceder, poner un móvil en modo avión y volver, entrar tarde, finalizar y revisar el ranking. Luego pulsa **Nueva actividad**.

## E. Cambiar frases
Edita `src/config/phrases.json` (`id` único; `image` y `alt` pueden ser `null`). Las imágenes van en `public/images/`. Opcionalmente, `"audio": "/media/a.mp3"` y `"video": "/media/v.mp4"` (archivos en `public/media/`). Publica con `git add .`, `git commit -m "Frases"`, `git push`. Hazlo entre actividades y usa **Nueva actividad**; no reutilices ids.

## F. Problemas habituales
| Síntoma | Solución |
|---|---|
| Página en blanco o no conecta | Revisa las variables; tras cambiarlas, redeploy. El proyecto gratuito de Supabase se pausa por inactividad: reactívalo. |
| "No se pudo entrar" | Activa los inicios anónimos y comprueba que ejecutaste el SQL. Con muchos móviles en la misma wifi, sube el límite de inicios anónimos en Authentication > Rate Limits. |
| Error de permisos / RLS | Verifica el `insert into admins` y cierra sesión o borra los datos del navegador. |
| Cambios con varios segundos de retraso | Comprueba en Database > Publications que `events` y `answers` están en `supabase_realtime`. |
| Falla el despliegue | Ejecuta `npm run build` en local y mira el primer error. |
| QR con URL incorrecta | Corrige `VITE_PUBLIC_URL`, redeploy y descarga el QR de nuevo. |

Los planes gratuitos tienen límites de conexiones y uso: consúltalos si esperas un grupo grande.
