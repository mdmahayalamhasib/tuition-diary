import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { User } from "./entities/user.entity";
import { AuthService } from "./auth.service";
import { AuthController } from "./auth.controller";
import { JwtModule } from "@nestjs/jwt";
import { ConfigService } from "@nestjs/config";
import { JwtStrategy } from './strategies/jwt.strategy';

@Module({
  imports: [
  TypeOrmModule.forFeature([User]),
  JwtModule.registerAsync({
    inject: [ConfigService],
    useFactory: (config: ConfigService) => ({
      secret: config.getOrThrow<string>("JWT_BEARER_SECRET"),
      signOptions: { expiresIn: "1h" },
    }),
  }),
],
  providers: [AuthService, JwtStrategy],
  controllers: [AuthController],
})
export class AuthModule {}