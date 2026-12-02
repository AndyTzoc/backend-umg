import { describe, expect, it } from 'vitest';
import { createProveedorSchema } from './proveedores.schemas.js';

describe('createProveedorSchema', () => {
  it('trims the name and normalises the email', () => {
    const parsed = createProveedorSchema.parse({
      nombre: '  Distribuidora Ana  ',
      email: ' VENTAS@Example.COM ',
    });

    expect(parsed.nombre).toBe('Distribuidora Ana');
    expect(parsed.email).toBe('ventas@example.com');
    expect(parsed.telefono).toBeUndefined();
    expect(parsed.direccion).toBeUndefined();
  });

  it('turns empty optional fields into undefined', () => {
    const parsed = createProveedorSchema.parse({
      nombre: 'Proveedor',
      email: '',
      telefono: '',
      direccion: '',
    });

    expect(parsed.email).toBeUndefined();
    expect(parsed.telefono).toBeUndefined();
    expect(parsed.direccion).toBeUndefined();
  });

  it('rejects a short name', () => {
    const result = createProveedorSchema.safeParse({ nombre: 'A' });
    expect(result.success).toBe(false);
  });

  it('rejects an invalid email', () => {
    const result = createProveedorSchema.safeParse({
      nombre: 'Proveedor',
      email: 'no-es-correo',
    });
    expect(result.success).toBe(false);
  });
});
