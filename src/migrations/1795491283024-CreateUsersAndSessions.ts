import type { MigrationInterface, QueryRunner } from 'typeorm';

/** Creates the two tables of the first authentication version. */
export class CreateUsersAndSessions1795491283024
  implements MigrationInterface
{
  name = 'CreateUsersAndSessions1795491283024';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE \`users\` (
        \`id\` int unsigned NOT NULL AUTO_INCREMENT,
        \`name\` varchar(80) NOT NULL,
        \`email\` varchar(254) NOT NULL,
        \`password_hash\` varchar(255) NOT NULL,
        \`created_at\` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
        \`updated_at\` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
        PRIMARY KEY (\`id\`),
        UNIQUE KEY \`users_email_unique\` (\`email\`)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci
    `);

    await queryRunner.query(`
      CREATE TABLE \`sessions\` (
        \`id\` char(64) NOT NULL,
        \`user_id\` varchar(36) NOT NULL,
        \`created_at\` datetime(3) NOT NULL,
        \`expires_at\` datetime(3) NOT NULL,
        \`last_active_at\` datetime(3) NOT NULL,
        \`mfa\` varchar(16) NULL,
        \`metadata\` json NULL,
        PRIMARY KEY (\`id\`),
        KEY \`sessions_user_id_idx\` (\`user_id\`),
        KEY \`sessions_expires_at_idx\` (\`expires_at\`)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci
    `);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE `sessions`');
    await queryRunner.query('DROP TABLE `users`');
  }
}
