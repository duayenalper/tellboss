import {
  CanActivate,
  ExecutionContext,
  Inject,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common'
import { AuthService } from './auth.service'

export const SESSION_COOKIE = 'tb_session'

@Injectable()
export class SessionGuard implements CanActivate {
  constructor(@Inject(AuthService) private readonly auth: AuthService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest<{
      cookies?: Record<string, string>
      headers: Record<string, string | string[] | undefined>
      staffSession?: unknown
    }>()
    const header = req.headers['x-session-token']
    const fromHeader = Array.isArray(header) ? header[0] : header
    const token = req.cookies?.[SESSION_COOKIE] ?? fromHeader
    if (!token) throw new UnauthorizedException('unauthenticated')
    req.staffSession = await this.auth.resolveSession(token)
    return true
  }
}
