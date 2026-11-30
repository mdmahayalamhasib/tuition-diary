import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";
import { Role } from "../../../common/enums/role.enum";

@Entity("users")
export class User {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ unique: true })
  email!: string;

  @Column({ select: false })
  passwordHash!: string;

  @Column({ type: "enum", enum: [Role.TUTOR, Role.GUARDIAN] })
  role!: Role.TUTOR | Role.GUARDIAN;
}