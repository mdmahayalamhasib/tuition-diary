import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateMonthlyFeesTable1796721731976 implements MigrationInterface {

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            CREATE TABLE public.monthly_fees (
            id SERIAL PRIMARY KEY,
            student_id INTEGER NOT NULL REFERENCES public.students(id),
            billing_month DATE NOT NULL,
            amount_paisa INTEGER NOT NULL,
            CONSTRAINT uq_monthly_fees_student_month
                UNIQUE (student_id, billing_month),
            CONSTRAINT chk_monthly_fees_first_day
                CHECK (EXTRACT(DAY FROM billing_month) = 1),
            CONSTRAINT chk_monthly_fees_amount
                CHECK (amount_paisa >= 0)
            )
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP TABLE public.monthly_fees`);
    }

}
