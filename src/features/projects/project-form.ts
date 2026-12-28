import { z } from 'zod'

export const NAME_MAX = 100

/** Los mensajes coinciden con los de la API para que el usuario vea siempre el mismo texto. */
export const projectSchema = z.object({
  projectName: z
    .string()
    .trim()
    .min(1, 'El nombre del proyecto no puede estar vacío')
    .max(NAME_MAX, 'El nombre del proyecto no puede superar los 100 caracteres'),
  description: z.string().trim().min(1, 'La descripción del proyecto no puede estar vacía'),
})

/** Al editar, la API admite dejar la descripción vacía. */
export const editProjectSchema = projectSchema.extend({ description: z.string().trim() })

export type ProjectFormValues = z.infer<typeof projectSchema>
