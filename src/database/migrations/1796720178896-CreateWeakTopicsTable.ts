import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateWeakTopicsTable1796720178896 implements MigrationInterface {

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
        CREATE TABLE public.weak_topics (
        id SERIAL PRIMARY KEY,
        student_id INTEGER NOT NULL REFERENCES public.students(id),
        topic TEXT NOT NULL,
        practice_plan TEXT NOT NULL,
        is_resolved BOOLEAN NOT NULL DEFAULT FALSE
        )
    `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP TABLE public.weak_topics`);
    }

}
