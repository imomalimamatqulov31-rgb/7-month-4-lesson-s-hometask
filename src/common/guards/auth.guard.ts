import { CanActivate, ExecutionContext, UnauthorizedException } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { Observable } from "rxjs";

export class AuthGuard implements CanActivate {
    constructor(private readonly jwtService: JwtService){}
   async canActivate(context: ExecutionContext):  Promise<boolean> {
        const request = context.switchToHttp().getRequest();
        const auth = request.headers.authorization;
        if(!auth) throw new UnauthorizedException("Unauthorized");
        const [type, token] = auth.split(" ");
        if(type !== "Bearer" || !token) throw new UnauthorizedException("Unauthorized");
        request.user
        return true;

        
    }
}