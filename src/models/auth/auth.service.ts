import { BadRequestException, Injectable, NotFoundException, Res, UnauthorizedException } from '@nestjs/common';
import { CreateUserDto, loginUserDto } from 'src/modules/user/dto/create-user.dto';
import { UserService } from 'src/modules/user/user.service';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';
import { MyResponse } from 'src/common/interfaces/response.interface';
import {type Response } from 'express';
import { type Request } from 'express';


@Injectable()
export class AuthService {
  constructor(private readonly userService: UserService,
    private readonly jwtService: JwtService
  ){}
async resgister(newUser: CreateUserDto, res: Response): Promise<MyResponse>{
  const findUser = await this.userService.findUserByEmail(newUser.email);
  if(findUser) throw new BadRequestException("User already exists");
 newUser.password = await bcrypt.hash(newUser.password, 10);
 let insertUser =  await this.userService.create(newUser);
 const accessToken = await this.jwtService.signAsync({ user_id: insertUser.id }, { secret: process.env.JWT_SECRET});
 return {message: "User successfully created", status:201, accessToken};


};
async login(loginUser: loginUserDto, res: Response):Promise<MyResponse>{
 const findUser = await this.userService.findUserByEmail(loginUser.email);
  if(!findUser) throw new NotFoundException("User not found");
  const checkPassword = await bcrypt.compare(loginUser.password, findUser.password);
  if(!checkPassword) throw new NotFoundException("User not found");
  const accessToken = await this.jwtService.signAsync({ user_id: findUser.id }, { secret: process.env.JWT_SECRET});
  const refreshToken = await this.jwtService.signAsync({ user_id: findUser.id }, { secret: process.env.JWT_REFRESH_SECRET});
  res.cookie("refresh_token", refreshToken, {httpOnly: true, maxAge: 1000 * 60 * 60 * 24 * 7});
 await this.userService.updateRefreshToken(findUser.id, refreshToken);
  return {message: "User successfully logged in", status:200, accessToken};
};
async refreshToken(req: Request): Promise<MyResponse> {
  const token = req.cookies.refresh_token;
  if (!token) throw new UnauthorizedException("Refresh token not found");
  const user = await this.userService.findUserByRefreshToken(token);
  if (!user) throw new UnauthorizedException("Invalid refresh token");
   const accessToken = await this.jwtService.signAsync(
    { user_id: user.id },{ secret: process.env.JWT_SECRET});
    return { message: "Access token refreshed", status: 200, accessToken };

}

}
