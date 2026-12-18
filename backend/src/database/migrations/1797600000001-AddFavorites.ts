import type { MigrationInterface, QueryRunner } from 'typeorm';

export class AddFavorites1797600000001 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "favorites" (
        "user_id" uuid NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
        "event_id" uuid NOT NULL REFERENCES "events"("id") ON DELETE CASCADE,
        "created_at" timestamptz NOT NULL DEFAULT now(),
        PRIMARY KEY ("user_id", "event_id")
      )
    `);
    await queryRunner.query(
      'CREATE INDEX "idx_favorites_event" ON "favorites" ("event_id")',
    );
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE "favorites"');
  }
}
