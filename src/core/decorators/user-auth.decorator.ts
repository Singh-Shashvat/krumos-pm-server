import { SetMetadata } from '@nestjs/common';

export const REQUIRE_USER_AUTH_KEY = 'requireUserAuth';
export const UserAuth = () => SetMetadata(REQUIRE_USER_AUTH_KEY, true);
