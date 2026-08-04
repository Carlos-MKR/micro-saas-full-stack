import { Controller, Get, UseGuards, Req, UnauthorizedException } from '@nestjs/common';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @UseGuards(JwtAuthGuard)
  @Get('me')
  async getMe(@Req() req: any) {
    const user = await this.usersService.findById(req.user.userId);
    if (!user) throw new UnauthorizedException('User not found');
    return { email: user.email, role: user.role, subscriptionStatus: user.subscriptionStatus, planName: user.planName };
  }

  @UseGuards(JwtAuthGuard)
  @Get('admin/users')
  async getAllUsers(@Req() req: any) {
    if (req.user.role !== 'admin') {
      throw new UnauthorizedException('Admin only access');
    }
    return this.usersService.findAll();
  }
}
