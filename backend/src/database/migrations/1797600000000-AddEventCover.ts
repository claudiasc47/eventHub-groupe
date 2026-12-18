import type { MigrationInterface, QueryRunner } from 'typeorm';

export class AddEventCover1797600000000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "events" ADD COLUMN "cover" varchar(32)
        CHECK ("cover" IN ('atelier_photo', 'atelier_sculpture', 'concert',
                           'salle_conference', 'salle_creativite', 'salle_reunion'))
    `);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('ALTER TABLE "events" DROP COLUMN "cover"');
  }
}
