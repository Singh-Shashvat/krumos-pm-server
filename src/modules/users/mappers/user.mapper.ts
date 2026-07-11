import { User } from '../../../database/entities/user.entity';
import { UserSummaryDto } from '../dto/responses/user-summary.dto';
import { UserProfileResponseDto } from '../dto/responses/user-profile-response.dto';

export class UserMapper {
  static toSummaryDto(user: User | null): UserSummaryDto | null {
    if (!user) return null;
    return {
      id: user.id,
      name: user.name,
      picture: user.picture,
    };
  }

  static toProfileDto(
    user: User,
    hasWorkspaces: boolean,
  ): UserProfileResponseDto {
    return {
      id: user.id,
      email: user.email,
      name: user.name,
      picture: user.picture || undefined,
      createdAt: user.createdAt,
      hasWorkspaces,
    };
  }
}
