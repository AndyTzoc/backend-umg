import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProveedorEntity } from './proveedor.entity.js';
import { ProveedoresController } from './proveedores.controller.js';
import { ProveedoresRepository } from './proveedores.repository.js';

@Module({
  imports: [TypeOrmModule.forFeature([ProveedorEntity])],
  controllers: [ProveedoresController],
  providers: [ProveedoresRepository],
})
export class ProveedoresModule {}
