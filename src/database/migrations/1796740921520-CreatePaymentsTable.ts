import { MigrationInterface, QueryRunner } from "typeorm";

export class CreatePaymentsTable1796740921520 implements MigrationInterface {

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            CREATE TABLE public.payments (
            id SERIAL PRIMARY KEY,
            monthly_fee_id INTEGER NOT NULL REFERENCES public.monthly_fees(id),
            amount_paisa INTEGER NOT NULL CHECK (amount_paisa > 0),
            paid_on DATE NOT NULL
            )
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP TABLE public.payments`);
    }

}
