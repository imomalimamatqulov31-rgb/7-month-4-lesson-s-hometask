import { Controller, Get, Post, Body, Patch, Param, Delete, Res, Req, UnauthorizedException } from '@nestjs/common';
import { AuthService } from './auth.service';
import { CreateUserDto, loginUserDto } from 'src/modules/user/dto/create-user.dto';
import {  type   Response} from 'express';
import { type Request } from 'express';



@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post("register")
  register(@Body()newUser: CreateUserDto, @Res({passthrough: true}) res: Response){
    return this.authService.resgister(newUser, res);

  };
  @Post("login")
 async  login(@Body()loginUser: loginUserDto, @Res({passthrough: true}) res: Response){
    return this.authService.login(loginUser, res);
 }
 @Post("refresh")
async refresh(@Req() req: Request) {
  return this.authService.refreshToken(req);
}

}
