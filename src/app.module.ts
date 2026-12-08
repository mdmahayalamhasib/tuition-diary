import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { PostgresDatabaseProviderModule } from "@/providers/database/postgres/provider.module";
import { AppController } from "@/src/app.controller";
import { AppService } from "@/src/app.service";
import global_config from "@/config/global_config";
import { BullModule } from "@nestjs/bull";
import { AuthModule } from "./modules/auth/auth.module";
import { StudentsModule } from './modules/students/students.module';
import { ClassLogsModule } from './modules/class-logs/class-logs.module';
import { WeakTopicsModule } from './modules/weak-topics/weak-topics.module';
import { FeesModule } from './modules/fees/fees.module';

@Module({
  imports: [
    PostgresDatabaseProviderModule,
    AuthModule,
    FeesModule,
    WeakTopicsModule,
    StudentsModule,
    ClassLogsModule,

    ConfigModule.forRoot({
      isGlobal: true,
      load: [],
    }),
    BullModule.forRoot({
      url: process.env.REDIS_URL,
    }),
    ConfigModule.forRoot({
      isGlobal: true,
      load: [global_config],
    }),
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
