import {
  Body,
  Controller,
  HttpCode,
  Post,
  ValidationPipe,
} from "@nestjs/common";
import { AuthService } from "./auth.service";
import { LoginDto } from "./dto/login.dto";

@Controller("auth")
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post("login")
  @HttpCode(200)
  login(@Body(new ValidationPipe({ whitelist: true })) body: LoginDto) {
    return this.authService.validateUser(body.email, body.password);
  }
}