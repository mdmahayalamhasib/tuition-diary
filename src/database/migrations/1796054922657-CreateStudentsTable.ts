import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateStudentsTable1796054922657 implements MigrationInterface {

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            CREATE TABLE public.students (
            id SERIAL PRIMARY KEY,
            name VARCHAR NOT NULL,
            class_level VARCHAR NOT NULL,
            tutor_id INTEGER NOT NULL REFERENCES public.users(id),
            guardian_id INTEGER NOT NULL REFERENCES public.users(id)
            )
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP TABLE public.students`);
    }

}
