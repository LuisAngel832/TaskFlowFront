# components/ui

Catálogo congelado a partir de la vista aprobada del proyecto con sus tareas. Las pantallas se construyen solo con estas piezas, importadas desde `@/components/ui`.

| Necesidad | Componente |
|---|---|
| Estructura y navegación | `AppShell`, `NavItem` |
| Cabecera de página; `link` queda junto al título también en el móvil | `PageHeader`, `PageHeaderSkeleton` |
| Superficie de una sección y su aviso de error | `Panel`, `PanelAlert` |
| Aviso junto a lo que lo provoca: error, éxito o información | `Notice` |
| Tabla que pasa a filas apiladas; el título abre un panel (`onOpen`) o una página (`href`) | `DataList` |
| Tablero de columnas con tarjetas arrastrables | `Board`, `BoardCard` |
| Filtros; con buscador, los selectores se pliegan cuando no caben | `FilterBar`, `FilterTabs`, `FilterSearch`, `FilterSelect` |
| Botones y enlaces | `Button`, `IconButton`, `TextLink` |
| Formularios | `Field` con `Input`, `Textarea` o `Select` |
| Panel lateral | `Sheet`, `SheetBody`, `SheetFooter` |
| Confirmación en el pie del panel | `ConfirmBar` |
| Pares de término y valor | `DescriptionList`, `Description` |
| Valor con icono; `emphasis` lo destaca o lo atenúa y `tone` le da el color de un estado | `Badge` |
| Estado editable con color, con `tone` | `Select` |
| Acción con varias opciones que parece un botón, como «Mover» | `ActionSelect` |
| Avance de un conjunto: cifras y barra | `Progress` |
| Texto e iconos | `Text`, `Icon` |
| Carga, vacío (con `steps`, los primeros pasos) y error | `Skeleton`, `EmptyState`, `ErrorState` |

## Reglas

- **Fuera de esta carpeta, `className` solo coloca:** flex, grid, márgenes, rellenos, tamaños y ajuste de línea. Colores, bordes, tipografía, radios y estados como `hover:` van aquí.
- **Sin controles propios:** nada de `<button>`, `<input>`, `<select>`, `<p>` y similares en las pantallas.
- **El color nunca va solo:** un estado lleva siempre su icono y su texto. El acento es para acciones; `progress` y `done`, para estados.
- **Arrastrar es un atajo:** cada `BoardCard` lleva un control que hace lo mismo con teclado. `@dnd-kit/core` solo se usa dentro de `Board`.
- **Lo recién guardado se ve:** `highlightedId` resalta una tarjeta del tablero y la lleva a la vista. La pantalla lo retira al cabo de un momento.
- **Los tokens** están en `src/styles/tokens.css` y son la única fuente de colores, tamaños de texto, radios y sombras. Cada color lleva su valor claro y su valor oscuro: nunca uses `dark:`.
- **El tablero va sobre la página,** no dentro de un `Panel`: sus columnas ya son contenedores.
- **Superficies:** `sunken` para lo que contiene tarjetas y para `hover`, `canvas` para la página y `surface` para paneles y tarjetas. Solo lleva sombra lo que está por encima: `card`, `drag` y `sheet`.
- **Espacios:** 1-2 dentro de un elemento, 3-4 entre elementos, 6 entre bloques y 8 entre secciones. El margen lateral de la página lo pone `AppShell`.
- **Avisos en su sitio:** `Notice` aparece junto a lo que ha fallado y no desaparece solo. No hay avisos flotantes.

`npm run lint` hace cumplir las dos primeras; las reglas están en `eslint/ui-frozen.js`.

## Si falta algo

Primero, compón con lo que hay. Si no basta, propón la variante o el componente nuevo y espera su aprobación antes de añadirlo aquí. Un cambio en una pieza existente afecta a todas las pantallas que la usan.
