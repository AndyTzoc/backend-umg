import {
  Body,
  Controller,
  Get,
  HttpCode,
  Logger,
  Post,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import {
  CurrentUser,
  Public,
  SignInService,
} from '@nestjs/authentication';
import { SkipThrottle, Throttle, ThrottlerGuard } from '@nestjs/throttler';
import { signInSchema, signUpSchema } from './auth.schemas.js';
import type { SignInInput, SignUpInput } from './auth.schemas.js';
import { CredentialsService } from './credentials.service.js';
import type { User } from '../users/user.js';

@Controller('auth')
@UseGuards(ThrottlerGuard)
export class AuthController {
  private readonly logger = new Logger(AuthController.name);

  constructor(
    private readonly credentials: CredentialsService,
    private readonly signInService: SignInService,
  ) {}

  @Public()
  @Post('sign-up')
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  async signUp(@Body({ schema: signUpSchema }) body: SignUpInput) {
    const user = await this.credentials.register(
      body.name,
      body.email,
      body.password,
    );
    await this.signInService.signIn(String(user.id), { method: 'password' });
    return user;
  }

  @Public()
  @Post('sign-in')
  @HttpCode(200)
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  async signIn(@Body({ schema: signInSchema }) body: SignInInput) {
    const user = await this.credentials.verify(body.email, body.password);
    if (!user) {
      throw new UnauthorizedException('Invalid email or password');
    }
    await this.signInService.signIn(String(user.id), { method: 'password' });
    return user;
  }

  @Public()
  @Post('sign-out')
  @HttpCode(204)
  @SkipThrottle()
  async signOut(): Promise<void> {
    const signedOut = await this.signInService.signOut();
    if (signedOut) {
      this.logger.log('security_event=sign_out');
    }
  }

  @Get('me')
  @SkipThrottle()
  me(@CurrentUser() user: User): User {
    return user;
  }
}
