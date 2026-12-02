import { z } from 'zod';

/** Empty optional fields arrive as `''` from HTML forms: treat them as absent. */
function blankToUndefined(value: unknown): unknown {
  return typeof value === 'string' && value.trim() === '' ? undefined : value;
}

const optionalEmail = z.preprocess(
  blankToUndefined,
  z
    .string()
    .trim()
    .max(254, 'El correo es demasiado largo')
    .pipe(z.email('Escribe un correo válido'))
    .transform((value) => value.normalize('NFC').toLowerCase())
    .optional(),
);

const optionalText = (max: number, message: string) =>
  z.preprocess(
    blankToUndefined,
    z.string().trim().max(max, message).optional(),
  );

export const createProveedorSchema = z.object({
  nombre: z
    .string()
    .trim()
    .min(2, 'El nombre debe tener al menos 2 caracteres')
    .max(120, 'El nombre no puede pasar de 120 caracteres'),
  email: optionalEmail,
  telefono: optionalText(30, 'El teléfono no puede pasar de 30 caracteres'),
  direccion: optionalText(200, 'La dirección no puede pasar de 200 caracteres'),
});

export const proveedorIdSchema = z.coerce
  .number()
  .int('El identificador debe ser un número entero')
  .positive('El identificador debe ser positivo');

export type CreateProveedorInput = z.infer<typeof createProveedorSchema>;
