# components/ui

Catálogo congelado a partir de la vista aprobada del proyecto con sus tareas. Las pantallas se construyen solo con estas piezas, importadas desde `@/components/ui`.

| Necesidad | Componente |
|---|---|
| Estructura y navegación | `AppShell`, `NavItem` |
| Cabecera de página | `PageHeader`, `PageHeaderSkeleton` |
| Superficie de una sección y su aviso de error | `Panel`, `PanelAlert` |
| Tabla que pasa a filas apiladas; el título abre un panel (`onOpen`) o una página (`href`) | `DataList` |
| Filtros | `FilterBar`, `FilterTabs`, `FilterSearch`, `FilterSelect` |
| Botones y enlaces | `Button`, `IconButton`, `TextLink` |
| Formularios | `Field` con `Input`, `Textarea` o `Select` |
| Panel lateral | `Sheet`, `SheetBody`, `SheetFooter` |
| Confirmación en el pie del panel | `ConfirmBar` |
| Pares de término y valor | `DescriptionList`, `Description` |
| Valor con icono; `emphasis` lo destaca o lo atenúa | `Badge` |
| Estado editable con color: `tone` y, en listas, `compact` | `Select` |
| Texto e iconos | `Text`, `Icon` |
| Carga, vacío y error | `Skeleton`, `EmptyState`, `ErrorState` |

## Reglas

- **Fuera de esta carpeta, `className` solo coloca:** flex, grid, márgenes, rellenos, tamaños y ajuste de línea. Colores, bordes, tipografía, radios y estados como `hover:` van aquí.
- **Sin controles propios:** nada de `<button>`, `<input>`, `<select>`, `<p>` y similares en las pantallas.
- **El color nunca va solo:** un estado lleva siempre su icono y su texto. El acento es para acciones; `progress` y `done`, para estados.
- **Los tokens** están en `src/styles/tokens.css` y son la única fuente de colores, tamaños de texto y radios.

`npm run lint` hace cumplir las dos primeras; las reglas están en `eslint/ui-frozen.js`.

## Si falta algo

Primero, compón con lo que hay. Si no basta, propón la variante o el componente nuevo y espera su aprobación antes de añadirlo aquí. Un cambio en una pieza existente afecta a todas las pantallas que la usan.
