import { MigrationInterface, QueryRunner } from 'typeorm';

export class Enhancements1783277504456 implements MigrationInterface {
  name = 'Enhancements1783277504456';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "subtasks" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "taskId" uuid NOT NULL, "title" text NOT NULL, "isCompleted" boolean NOT NULL DEFAULT false, "createdBy" uuid NOT NULL, "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_035c1c153f0239ecc95be448d96" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_SUBTASK_TASK_ID" ON "subtasks"  ("taskId") `,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."task_assignment_requests_status_enum" AS ENUM('PENDING', 'APPROVED', 'REJECTED')`,
    );
    await queryRunner.query(
      `CREATE TABLE "task_assignment_requests" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "taskId" uuid NOT NULL, "projectId" uuid NOT NULL, "requesterId" uuid NOT NULL, "managerId" uuid NOT NULL, "status" "public"."task_assignment_requests_status_enum" NOT NULL DEFAULT 'PENDING', "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_5f89561d1de962dea8929451955" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_REQUEST_MANAGER_ID" ON "task_assignment_requests"  ("managerId") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_REQUEST_REQUESTER_ID" ON "task_assignment_requests"  ("requesterId") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_REQUEST_PROJECT_ID" ON "task_assignment_requests"  ("projectId") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_REQUEST_TASK_ID" ON "task_assignment_requests"  ("taskId") `,
    );
    await queryRunner.query(`ALTER TABLE "projects" ADD "managerId" uuid`);
    await queryRunner.query(
      `ALTER TABLE "projects" ADD CONSTRAINT "FK_239dec66b26610938a98a7b7bd3" FOREIGN KEY ("managerId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "subtasks" ADD CONSTRAINT "FK_bde15cf8f7b07bb4ccad8ef6fa3" FOREIGN KEY ("taskId") REFERENCES "tasks"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "subtasks" ADD CONSTRAINT "FK_30de26712d05aeff61e1b462cba" FOREIGN KEY ("createdBy") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "task_assignment_requests" ADD CONSTRAINT "FK_ba5df80c543206a24ad1b8805be" FOREIGN KEY ("taskId") REFERENCES "tasks"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "task_assignment_requests" ADD CONSTRAINT "FK_dab22013a93fc78d5a2306a2353" FOREIGN KEY ("projectId") REFERENCES "projects"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "task_assignment_requests" ADD CONSTRAINT "FK_f6070651105524215da4fdc0bca" FOREIGN KEY ("requesterId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "task_assignment_requests" ADD CONSTRAINT "FK_da501f4636b903ddde4d4ded45c" FOREIGN KEY ("managerId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "task_assignment_requests" DROP CONSTRAINT "FK_da501f4636b903ddde4d4ded45c"`,
    );
    await queryRunner.query(
      `ALTER TABLE "task_assignment_requests" DROP CONSTRAINT "FK_f6070651105524215da4fdc0bca"`,
    );
    await queryRunner.query(
      `ALTER TABLE "task_assignment_requests" DROP CONSTRAINT "FK_dab22013a93fc78d5a2306a2353"`,
    );
    await queryRunner.query(
      `ALTER TABLE "task_assignment_requests" DROP CONSTRAINT "FK_ba5df80c543206a24ad1b8805be"`,
    );
    await queryRunner.query(
      `ALTER TABLE "subtasks" DROP CONSTRAINT "FK_30de26712d05aeff61e1b462cba"`,
    );
    await queryRunner.query(
      `ALTER TABLE "subtasks" DROP CONSTRAINT "FK_bde15cf8f7b07bb4ccad8ef6fa3"`,
    );
    await queryRunner.query(
      `ALTER TABLE "projects" DROP CONSTRAINT "FK_239dec66b26610938a98a7b7bd3"`,
    );
    await queryRunner.query(`ALTER TABLE "projects" DROP COLUMN "managerId"`);
    await queryRunner.query(`DROP INDEX "public"."IDX_REQUEST_TASK_ID"`);
    await queryRunner.query(`DROP INDEX "public"."IDX_REQUEST_PROJECT_ID"`);
    await queryRunner.query(`DROP INDEX "public"."IDX_REQUEST_REQUESTER_ID"`);
    await queryRunner.query(`DROP INDEX "public"."IDX_REQUEST_MANAGER_ID"`);
    await queryRunner.query(`DROP TABLE "task_assignment_requests"`);
    await queryRunner.query(
      `DROP TYPE "public"."task_assignment_requests_status_enum"`,
    );
    await queryRunner.query(`DROP INDEX "public"."IDX_SUBTASK_TASK_ID"`);
    await queryRunner.query(`DROP TABLE "subtasks"`);
  }
}
