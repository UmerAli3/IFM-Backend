import { createParamDecorator, ExecutionContext } from '@nestjs/common';

export type VendorJWTPayload = {
  id: number;
  sub: string;
  email: string;
  roles: string;
};

export const AuthUser = createParamDecorator(
  (data: unknown, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    return request.user as VendorJWTPayload;
  },
);
