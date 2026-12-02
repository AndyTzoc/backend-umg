import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ProveedorEntity } from './proveedor.entity.js';
import type { Proveedor } from './proveedor.js';
import type { CreateProveedorInput } from './proveedores.schemas.js';

function toProveedor(row: ProveedorEntity): Proveedor {
  return {
    id: row.id,
    nombre: row.nombre,
    email: row.email,
    telefono: row.telefono,
    direccion: row.direccion,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

@Injectable()
export class ProveedoresRepository {
  constructor(
    @InjectRepository(ProveedorEntity)
    private readonly proveedores: Repository<ProveedorEntity>,
  ) {}

  /** Every supplier, alphabetically. */
  async findAll(): Promise<Proveedor[]> {
    const rows = await this.proveedores.find({ order: { nombre: 'ASC' } });
    return rows.map(toProveedor);
  }

  async create(input: CreateProveedorInput): Promise<Proveedor> {
    const row = this.proveedores.create({
      nombre: input.nombre,
      email: input.email ?? null,
      telefono: input.telefono ?? null,
      direccion: input.direccion ?? null,
    });
    return toProveedor(await this.proveedores.save(row));
  }

  /** `true` when a row was deleted, `false` when the id did not exist. */
  async remove(id: number): Promise<boolean> {
    const result = await this.proveedores.delete({ id });
    return (result.affected ?? 0) > 0;
  }
}
