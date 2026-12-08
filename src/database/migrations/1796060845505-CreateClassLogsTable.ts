import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateClassLogsTable1796060845505 implements MigrationInterface {

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
        CREATE TABLE public.class_logs (
        id SERIAL PRIMARY KEY,
        student_id INTEGER NOT NULL REFERENCES public.students(id),
        class_date DATE NOT NULL,
        topic TEXT NOT NULL
        )
    `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP TABLE public.class_logs`);
    }

}
