import { z } from 'zod';

/**
 * One address, one account: trim, NFC-normalise and lower-case before both
 * validating and comparing. The same rules live in the frontend schemas.
 */
export const emailSchema = z
  .string()
  .trim()
  .min(1, 'Escribe tu correo')
  .max(254, 'El correo es demasiado largo')
  .pipe(z.email('Escribe un correo válido'))
  .transform((value) => value.normalize('NFC').toLowerCase());

export const signUpSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'El nombre debe tener al menos 2 caracteres')
    .max(80, 'El nombre no puede pasar de 80 caracteres'),
  email: emailSchema,
  password: z
    .string()
    .min(8, 'La contraseña debe tener al menos 8 caracteres')
    .max(128, 'La contraseña no puede pasar de 128 caracteres'),
});

export const signInSchema = z.object({
  email: emailSchema,
  // Sign-in does not enforce the current length rule: older passwords must
  // still work. Only absurd sizes are rejected before hashing.
  password: z
    .string()
    .min(1, 'Escribe tu contraseña')
    .max(128, 'La contraseña no puede pasar de 128 caracteres'),
});

export type SignUpInput = z.infer<typeof signUpSchema>;
export type SignInInput = z.infer<typeof signInSchema>;
