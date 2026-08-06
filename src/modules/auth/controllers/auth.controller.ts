import {
  Controller,
  Get,
  Post,
  UseGuards,
  Request,
  Response,
  UnauthorizedException,
} from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { EnvConfig } from '../../../core/config/env.config';
import { AuthService } from '../services/auth.service';
import { UsersService } from '../../users/services/users.service';
import { WorkspacesService } from '../../workspaces/services/workspaces.service';
import { GoogleOAuthGuard } from '../../../core/guards/google-oauth.guard';
import {
  AppResponse,
  SuccessMessageDto,
} from '../../../core/data/dto/api-response.dto';
import { Public } from '../../../core/decorators/public.decorator';
import { UserAuth } from '../../../core/decorators/user-auth.decorator';
import { CurrentUserService } from '../../../core/services/currentUser/currentUser.service';
import { ApiAppResponse } from '../../../core/decorators/api-app-response.decorator';
import { UserProfileResponseDto } from '../../users/dto/responses/user-profile-response.dto';
import { UserMapper } from '../../users/mappers/user.mapper';
import type { AuthenticatedRequest } from '@/types/request.interface';
import type { Response as ExpressResponse } from 'express';

@ApiTags('Authentication')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly usersService: UsersService,
    private readonly workspacesService: WorkspacesService,
    private readonly envConfig: EnvConfig,
    private readonly currentUserService: CurrentUserService,
  ) {}

  @Get('google')
  @Public()
  @UseGuards(GoogleOAuthGuard)
  @ApiOperation({ summary: 'Initiate Google OAuth login flow' })
  @ApiAppResponse({ type: String })
  async googleAuth() {
    // Handled by GoogleOAuthGuard redirection
  }

  @Get('google/callback')
  @Public()
  @UseGuards(GoogleOAuthGuard)
  @ApiOperation({ summary: 'Google OAuth callback and redirection' })
  @ApiAppResponse({ type: String })
  async googleAuthRedirect(
    @Request() req: AuthenticatedRequest,
    @Response() res: ExpressResponse,
  ) {
    if (!req.user) {
      throw new UnauthorizedException('Google authentication failed');
    }

    // Google strategy validation attaches user info to req.user
    const { email, name, picture } = req.user;

    // Resolve user in our database
    const dbUser = await this.authService.validateOAuthUser(
      email,
      name,
      picture,
    );

    // Issue token
    const { accessToken } = this.authService.login(dbUser);

    res.cookie('krumos_token', accessToken, {
      httpOnly: true,
      secure: this.envConfig.appConfig.isProduction,
      sameSite: this.envConfig.appConfig.isProduction ? 'none' : 'lax',
      maxAge: 24 * 60 * 60 * 1000,
    });

    // Redirect to frontend callback page with the token
    const frontendUrl = this.envConfig.appConfig.primaryFrontendUrl;
    return res.redirect(`${frontendUrl}/auth/callback?token=${accessToken}`);
  }

  @Get('me')
  @UserAuth()
  @ApiOperation({ summary: 'Get current user profile information' })
  @ApiAppResponse({ type: UserProfileResponseDto })
  async getProfile() {
    const userId = this.currentUserService.getUserId();
    const user = await this.usersService.findById(userId);
    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    const workspaces = await this.workspacesService.findByUserId(user.id);

    return AppResponse.success(
      UserMapper.toProfileDto(user, workspaces.length > 0),
    );
  }

  @Post('logout')
  @Public()
  @ApiOperation({ summary: 'Logout and clear session cookie' })
  @ApiAppResponse({ type: SuccessMessageDto })
  logout(@Response() res: ExpressResponse) {
    res.clearCookie('krumos_token', {
      httpOnly: true,
      secure: this.envConfig.appConfig.isProduction,
      sameSite: this.envConfig.appConfig.isProduction ? 'none' : 'lax',
    });
    return res.json(
      AppResponse.success({ message: 'Logged out successfully' }),
    );
  }
}
