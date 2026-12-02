import { describe, expect, it, vi } from 'vitest';
import type { Repository } from 'typeorm';
import { ProveedorEntity } from './proveedor.entity.js';
import { ProveedoresRepository } from './proveedores.repository.js';

function row(overrides: Partial<ProveedorEntity> = {}): ProveedorEntity {
  const entity = new ProveedorEntity();
  entity.id = 1;
  entity.nombre = 'Distribuidora Ana';
  entity.email = 'ventas@example.com';
  entity.telefono = null;
  entity.direccion = null;
  entity.createdAt = new Date('2026-01-01T00:00:00Z');
  entity.updatedAt = new Date('2026-01-01T00:00:00Z');
  return Object.assign(entity, overrides);
}

function repository(overrides: Partial<Repository<ProveedorEntity>> = {}) {
  return {
    create: vi.fn((value: Partial<ProveedorEntity>) => row(value)),
    save: vi.fn(async (value: ProveedorEntity) => value),
    find: vi.fn(async () => [row()]),
    delete: vi.fn(async () => ({ affected: 1 })),
    ...overrides,
  } as unknown as Repository<ProveedorEntity>;
}

describe('ProveedoresRepository', () => {
  it('stores missing optional fields as null', async () => {
    const repo = repository();
    const proveedores = new ProveedoresRepository(repo);

    const created = await proveedores.create({ nombre: 'Distribuidora Ana' });

    expect(repo.create).toHaveBeenCalledWith({
      nombre: 'Distribuidora Ana',
      email: null,
      telefono: null,
      direccion: null,
    });
    expect(created).toMatchObject({ id: 1, nombre: 'Distribuidora Ana' });
  });

  it('lists suppliers ordered by name', async () => {
    const repo = repository();
    const proveedores = new ProveedoresRepository(repo);

    await proveedores.findAll();

    expect(repo.find).toHaveBeenCalledWith({ order: { nombre: 'ASC' } });
  });

  it('reports whether a delete removed a row', async () => {
    await expect(
      new ProveedoresRepository(repository()).remove(1),
    ).resolves.toBe(true);

    const empty = new ProveedoresRepository(
      repository({ delete: vi.fn(async () => ({ affected: 0 })) }),
    );
    await expect(empty.remove(99)).resolves.toBe(false);
  });
});
