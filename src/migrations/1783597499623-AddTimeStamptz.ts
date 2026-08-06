import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddTimeStamptz1783597499623 implements MigrationInterface {
  name = 'AddTimeStamptz1783597499623';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "invitations" DROP COLUMN "expiresAt"`,
    );
    await queryRunner.query(
      `ALTER TABLE "invitations" ADD "expiresAt" TIMESTAMP WITH TIME ZONE NOT NULL`,
    );
    await queryRunner.query(`ALTER TABLE "tasks" DROP COLUMN "dueDate"`);
    await queryRunner.query(
      `ALTER TABLE "tasks" ADD "dueDate" TIMESTAMP WITH TIME ZONE`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "tasks" DROP COLUMN "dueDate"`);
    await queryRunner.query(`ALTER TABLE "tasks" ADD "dueDate" TIMESTAMP`);
    await queryRunner.query(
      `ALTER TABLE "invitations" DROP COLUMN "expiresAt"`,
    );
    await queryRunner.query(
      `ALTER TABLE "invitations" ADD "expiresAt" TIMESTAMP NOT NULL`,
    );
  }
}
