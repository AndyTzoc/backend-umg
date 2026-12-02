import type { MigrationInterface, QueryRunner } from 'typeorm';

/** Creates the `proveedores` table. */
export class CreateProveedores1795660013629 implements MigrationInterface {
  name = 'CreateProveedores1795660013629';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE \`proveedores\` (
        \`id\` int unsigned NOT NULL AUTO_INCREMENT,
        \`nombre\` varchar(120) NOT NULL,
        \`email\` varchar(254) NULL,
        \`telefono\` varchar(30) NULL,
        \`direccion\` varchar(200) NULL,
        \`created_at\` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
        \`updated_at\` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
        PRIMARY KEY (\`id\`),
        KEY \`proveedores_nombre_idx\` (\`nombre\`)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci
    `);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE `proveedores`');
  }
}
