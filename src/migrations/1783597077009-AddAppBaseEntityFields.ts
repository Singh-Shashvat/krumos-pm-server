import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddAppBaseEntityFields1783597077009 implements MigrationInterface {
  name = 'AddAppBaseEntityFields1783597077009';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "workspaces" DROP COLUMN "deletedAt"`);
    await queryRunner.query(`ALTER TABLE "projects" DROP COLUMN "deletedAt"`);
    await queryRunner.query(`ALTER TABLE "tasks" DROP COLUMN "deletedAt"`);
    await queryRunner.query(
      `ALTER TABLE "comments" ADD "active" boolean NOT NULL DEFAULT true`,
    );
    await queryRunner.query(`ALTER TABLE "comments" ADD "createdBy" uuid`);
    await queryRunner.query(`ALTER TABLE "comments" ADD "updatedBy" uuid`);
    await queryRunner.query(
      `ALTER TABLE "invitations" ADD "active" boolean NOT NULL DEFAULT true`,
    );
    await queryRunner.query(
      `ALTER TABLE "invitations" ADD "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()`,
    );
    await queryRunner.query(`ALTER TABLE "invitations" ADD "createdBy" uuid`);
    await queryRunner.query(`ALTER TABLE "invitations" ADD "updatedBy" uuid`);
    await queryRunner.query(
      `ALTER TABLE "notifications" ADD "active" boolean NOT NULL DEFAULT true`,
    );
    await queryRunner.query(
      `ALTER TABLE "notifications" ADD "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()`,
    );
    await queryRunner.query(`ALTER TABLE "notifications" ADD "createdBy" uuid`);
    await queryRunner.query(`ALTER TABLE "notifications" ADD "updatedBy" uuid`);
    await queryRunner.query(
      `ALTER TABLE "users" ADD "active" boolean NOT NULL DEFAULT true`,
    );
    await queryRunner.query(`ALTER TABLE "users" ADD "createdBy" uuid`);
    await queryRunner.query(`ALTER TABLE "users" ADD "updatedBy" uuid`);
    await queryRunner.query(
      `ALTER TABLE "workspace_members" ADD "active" boolean NOT NULL DEFAULT true`,
    );
    await queryRunner.query(
      `ALTER TABLE "workspace_members" ADD "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()`,
    );
    await queryRunner.query(
      `ALTER TABLE "workspace_members" ADD "createdBy" uuid`,
    );
    await queryRunner.query(
      `ALTER TABLE "workspace_members" ADD "updatedBy" uuid`,
    );
    await queryRunner.query(
      `ALTER TABLE "workspaces" ADD "active" boolean NOT NULL DEFAULT true`,
    );
    await queryRunner.query(`ALTER TABLE "workspaces" ADD "createdBy" uuid`);
    await queryRunner.query(`ALTER TABLE "workspaces" ADD "updatedBy" uuid`);
    await queryRunner.query(
      `ALTER TABLE "projects" ADD "active" boolean NOT NULL DEFAULT true`,
    );
    await queryRunner.query(`ALTER TABLE "projects" ADD "createdBy" uuid`);
    await queryRunner.query(`ALTER TABLE "projects" ADD "updatedBy" uuid`);
    await queryRunner.query(
      `ALTER TABLE "subtasks" ADD "active" boolean NOT NULL DEFAULT true`,
    );
    await queryRunner.query(
      `ALTER TABLE "subtasks" ADD "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()`,
    );
    await queryRunner.query(`ALTER TABLE "subtasks" ADD "updatedBy" uuid`);
    await queryRunner.query(
      `ALTER TABLE "task_assignment_requests" ADD "active" boolean NOT NULL DEFAULT true`,
    );
    await queryRunner.query(
      `ALTER TABLE "task_assignment_requests" ADD "createdBy" uuid`,
    );
    await queryRunner.query(
      `ALTER TABLE "task_assignment_requests" ADD "updatedBy" uuid`,
    );
    await queryRunner.query(
      `ALTER TABLE "tasks" ADD "active" boolean NOT NULL DEFAULT true`,
    );
    await queryRunner.query(`ALTER TABLE "tasks" ADD "createdBy" uuid`);
    await queryRunner.query(`ALTER TABLE "tasks" ADD "updatedBy" uuid`);
    await queryRunner.query(
      `ALTER TABLE "activity_logs" ADD "active" boolean NOT NULL DEFAULT true`,
    );
    await queryRunner.query(
      `ALTER TABLE "activity_logs" ADD "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()`,
    );
    await queryRunner.query(`ALTER TABLE "activity_logs" ADD "createdBy" uuid`);
    await queryRunner.query(`ALTER TABLE "activity_logs" ADD "updatedBy" uuid`);
    await queryRunner.query(
      `ALTER TABLE "projects" DROP CONSTRAINT "FK_1beb66d6bdd694692f8eb9881b4"`,
    );
    await queryRunner.query(
      `ALTER TABLE "projects" ALTER COLUMN "creatorId" DROP NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "subtasks" DROP CONSTRAINT "FK_30de26712d05aeff61e1b462cba"`,
    );
    await queryRunner.query(
      `ALTER TABLE "subtasks" ALTER COLUMN "createdBy" DROP NOT NULL`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_NOTIFICATION_WORKSPACE_USER" ON "notifications"  ("workspaceId", "userId") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_TASK_PROJECT_STATUS" ON "tasks"  ("projectId", "status") `,
    );
    await queryRunner.query(
      `ALTER TABLE "projects" ADD CONSTRAINT "FK_1beb66d6bdd694692f8eb9881b4" FOREIGN KEY ("creatorId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "subtasks" ADD CONSTRAINT "FK_30de26712d05aeff61e1b462cba" FOREIGN KEY ("createdBy") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "subtasks" DROP CONSTRAINT "FK_30de26712d05aeff61e1b462cba"`,
    );
    await queryRunner.query(
      `ALTER TABLE "projects" DROP CONSTRAINT "FK_1beb66d6bdd694692f8eb9881b4"`,
    );
    await queryRunner.query(`DROP INDEX "public"."IDX_TASK_PROJECT_STATUS"`);
    await queryRunner.query(
      `DROP INDEX "public"."IDX_NOTIFICATION_WORKSPACE_USER"`,
    );
    await queryRunner.query(
      `ALTER TABLE "subtasks" ALTER COLUMN "createdBy" SET NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "subtasks" ADD CONSTRAINT "FK_30de26712d05aeff61e1b462cba" FOREIGN KEY ("createdBy") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "projects" ALTER COLUMN "creatorId" SET NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "projects" ADD CONSTRAINT "FK_1beb66d6bdd694692f8eb9881b4" FOREIGN KEY ("creatorId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "activity_logs" DROP COLUMN "updatedBy"`,
    );
    await queryRunner.query(
      `ALTER TABLE "activity_logs" DROP COLUMN "createdBy"`,
    );
    await queryRunner.query(
      `ALTER TABLE "activity_logs" DROP COLUMN "updatedAt"`,
    );
    await queryRunner.query(`ALTER TABLE "activity_logs" DROP COLUMN "active"`);
    await queryRunner.query(`ALTER TABLE "tasks" DROP COLUMN "updatedBy"`);
    await queryRunner.query(`ALTER TABLE "tasks" DROP COLUMN "createdBy"`);
    await queryRunner.query(`ALTER TABLE "tasks" DROP COLUMN "active"`);
    await queryRunner.query(
      `ALTER TABLE "task_assignment_requests" DROP COLUMN "updatedBy"`,
    );
    await queryRunner.query(
      `ALTER TABLE "task_assignment_requests" DROP COLUMN "createdBy"`,
    );
    await queryRunner.query(
      `ALTER TABLE "task_assignment_requests" DROP COLUMN "active"`,
    );
    await queryRunner.query(`ALTER TABLE "subtasks" DROP COLUMN "updatedBy"`);
    await queryRunner.query(`ALTER TABLE "subtasks" DROP COLUMN "updatedAt"`);
    await queryRunner.query(`ALTER TABLE "subtasks" DROP COLUMN "active"`);
    await queryRunner.query(`ALTER TABLE "projects" DROP COLUMN "updatedBy"`);
    await queryRunner.query(`ALTER TABLE "projects" DROP COLUMN "createdBy"`);
    await queryRunner.query(`ALTER TABLE "projects" DROP COLUMN "active"`);
    await queryRunner.query(`ALTER TABLE "workspaces" DROP COLUMN "updatedBy"`);
    await queryRunner.query(`ALTER TABLE "workspaces" DROP COLUMN "createdBy"`);
    await queryRunner.query(`ALTER TABLE "workspaces" DROP COLUMN "active"`);
    await queryRunner.query(
      `ALTER TABLE "workspace_members" DROP COLUMN "updatedBy"`,
    );
    await queryRunner.query(
      `ALTER TABLE "workspace_members" DROP COLUMN "createdBy"`,
    );
    await queryRunner.query(
      `ALTER TABLE "workspace_members" DROP COLUMN "updatedAt"`,
    );
    await queryRunner.query(
      `ALTER TABLE "workspace_members" DROP COLUMN "active"`,
    );
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "updatedBy"`);
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "createdBy"`);
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "active"`);
    await queryRunner.query(
      `ALTER TABLE "notifications" DROP COLUMN "updatedBy"`,
    );
    await queryRunner.query(
      `ALTER TABLE "notifications" DROP COLUMN "createdBy"`,
    );
    await queryRunner.query(
      `ALTER TABLE "notifications" DROP COLUMN "updatedAt"`,
    );
    await queryRunner.query(`ALTER TABLE "notifications" DROP COLUMN "active"`);
    await queryRunner.query(
      `ALTER TABLE "invitations" DROP COLUMN "updatedBy"`,
    );
    await queryRunner.query(
      `ALTER TABLE "invitations" DROP COLUMN "createdBy"`,
    );
    await queryRunner.query(
      `ALTER TABLE "invitations" DROP COLUMN "updatedAt"`,
    );
    await queryRunner.query(`ALTER TABLE "invitations" DROP COLUMN "active"`);
    await queryRunner.query(`ALTER TABLE "comments" DROP COLUMN "updatedBy"`);
    await queryRunner.query(`ALTER TABLE "comments" DROP COLUMN "createdBy"`);
    await queryRunner.query(`ALTER TABLE "comments" DROP COLUMN "active"`);
    await queryRunner.query(
      `ALTER TABLE "tasks" ADD "deletedAt" TIMESTAMP WITH TIME ZONE`,
    );
    await queryRunner.query(
      `ALTER TABLE "projects" ADD "deletedAt" TIMESTAMP WITH TIME ZONE`,
    );
    await queryRunner.query(
      `ALTER TABLE "workspaces" ADD "deletedAt" TIMESTAMP WITH TIME ZONE`,
    );
  }
}
