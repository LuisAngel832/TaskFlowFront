/** Devuelve el valor solo si es una de las opciones: sirve para leer filtros de la URL. */
export function oneOf<T extends string>(options: readonly T[], value: string | null): T | undefined {
  return options.find((option) => option === value)
}
