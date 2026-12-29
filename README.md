# TaskFlowFront

Frontend de [TaskFlow API](https://github.com/LuisAngel832/TaskFlowBack): React, TypeScript, Vite y Tailwind.

## Desarrollo

Requiere Node 22.12 o superior y la API en `http://localhost:8080`.

```bash
npm install
cp .env.example .env.local
npm run dev
```

La aplicación se abre en `http://localhost:5173`, el origen que la API admite por defecto en CORS.

La sesión se guarda en el navegador y dura lo que el token de la API: 240 minutos.

## Docker

Con la API en marcha en `http://localhost:8080`:

```bash
docker compose up -d --build
```

La aplicación se abre en `http://localhost:8082`. nginx sirve la web y reenvía `/api` a la API, así que no hay que configurar CORS.

| Variable | Valor por defecto |
|---|---|
| `FRONT_PORT` | `8082` |
| `API_URL`, sin barra final | `http://host.docker.internal:8080` |

## Comprobaciones

```bash
npm run typecheck
npm run lint
npm test
npm run build
```

## Interfaz

Las pantallas se construyen solo con el catálogo de [`src/components/ui`](src/components/ui/README.md); `npm run lint` rechaza los estilos propios fuera de esa carpeta.
