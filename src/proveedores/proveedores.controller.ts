import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  NotFoundException,
  Param,
  Post,
} from '@nestjs/common';
import { ProveedoresRepository } from './proveedores.repository.js';
import {
  createProveedorSchema,
  proveedorIdSchema,
} from './proveedores.schemas.js';
import type { CreateProveedorInput } from './proveedores.schemas.js';

// No @Public(): the global session guard protects every supplier route.
@Controller('proveedores')
export class ProveedoresController {
  constructor(private readonly proveedores: ProveedoresRepository) {}

  @Get()
  list() {
    return this.proveedores.findAll();
  }

  @Post()
  create(@Body({ schema: createProveedorSchema }) body: CreateProveedorInput) {
    return this.proveedores.create(body);
  }

  @Delete(':id')
  @HttpCode(204)
  async remove(
    @Param('id', { schema: proveedorIdSchema }) id: number,
  ): Promise<void> {
    const removed = await this.proveedores.remove(id);
    if (!removed) {
      throw new NotFoundException('Proveedor no encontrado');
    }
  }
}
