import {
  Body,
  Controller,
  Get,
  HttpCode,
  Post,
  Req,
  UseGuards,
  ValidationPipe,
} from "@nestjs/common";
import { AuthService } from "./auth.service";
import { LoginDto } from "./dto/login.dto";
import { JwtGuard } from '../../common/guard/jwt.guard';
import type { User } from './entities/user.entity';

@Controller("auth")
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post("login")
  @HttpCode(200)
  login(@Body(new ValidationPipe({ whitelist: true })) body: LoginDto) {
    return this.authService.login(body.email, body.password);
  }

  @Get('me')
  @UseGuards(JwtGuard)
  getMe(@Req() request: { user: Pick<User, 'id' | 'email' | 'role'> }) {
    const { id, email, role } = request.user;
    return { id, email, role };
  }
}