import {
    Body,
    Controller,
    InternalServerErrorException,
    Post,
    Get,
    Res,
    UseGuards,
    Req,
    UseInterceptors,
    Put,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import type { Request, Response } from 'express';
import { SignUpDto } from './dto/sign-up.dto';
import { RemovePasswordInterceptor } from 'src/common/interceptors/remove-password/remove-password.interceptor';
import { AuthGuard } from 'src/config/guards/jwt-auth.guard';
import { Public } from 'src/config/decorator/public.decorator';
import { ChangePasswordDto } from './dto/change-password.dto';
import { SessionService } from 'src/features/session/session.service';
import { LogInDto } from './dto/login.dto';
import { ResponseMessage } from 'src/common/enum/response.enum';
import { UpdateUserDto } from './dto/update-user.dto';
import { SignThirdDto } from './dto/sign-third.dto';

@Controller('user')
export class UserController {
    constructor(
        private readonly authService: AuthService,
        private readonly sessionService: SessionService,
    ) { }

    @Public()
    @Post('auth/sign-up')
    async signUp(
        @Body() newUserBody: SignUpDto,
        @Res() res: Response,
        @Req() req: Request,
    ) {
        try {
            const userAgent = req.headers['user-agent'] ?? 'Unknown';
            const newUser = await this.authService.signUp(newUserBody);
            await this.sessionService.create({
                userId: newUser.userId,
                token: newUser.token,
                device: userAgent,
            });

            res.status(201).send({
                message: ResponseMessage.CREATE_SUCCESSFUL,
                user: newUser,
            });
        } catch (err: any) {
            throw new InternalServerErrorException({
                error: ResponseMessage.NOT_CREATE,
                message: err.message,
            });
        }
    }

    @Public()
    @Post('auth/sign-in-third-party')
    async signThirdParty(
        @Body() newUserBody: SignThirdDto,
        @Res() res: Response,
        @Req() req: Request,
    ) {
        try {
            const userAgent = req.headers['user-agent'] ?? 'Unknown';
            const newUser = await this.authService.signThirdParty(newUserBody);
            await this.sessionService.create({
                userId: newUser.userId,
                token: newUser.token,
                device: userAgent,
            });

            res.status(200).send({
                message: ResponseMessage.CREATE_SUCCESSFUL,
                user: newUser,
            });
        } catch (err: any) {
            throw new InternalServerErrorException({
                error: ResponseMessage.NOT_CREATE,
                message: err.message,
            });
        }
    }

    @Public()
    @Post('auth/sign-in')
    async signIn(
        @Body() credentials: LogInDto,
        @Res() res: Response,
        @Req() req: Request,
    ) {
        try {
            const userAgent = req.headers['user-agent'] ?? 'Unknown';
            const {
                user,
                token,
                userID,
            }: { user: any; userID: number; token: string } =
                await this.authService.signIn(credentials);

            await this.sessionService.create({
                userId: userID,
                token,
                device: userAgent,
            });

            res.send({
                message: ResponseMessage.SINGIN_SUCCESSFUL,
                user: {
                    ...user,
                    token,
                },
            });
        } catch (err: any) {
            throw new InternalServerErrorException({
                error: ResponseMessage.ERROR_SIGN_IN,
                message: err.message,
            });
        }
    }

    @UseGuards(AuthGuard)
    @Get('auth/sign-out')
    async signOut(
        @Req() req: Request,
    ): Promise<{ message: string; anonimus: any }> {
        try {
            const authHeader = req.headers.authorization;
            if (!authHeader) {
                throw new Error('Authorization header is missing');
            }
            const token = authHeader.split(' ')[1];
            const email = (req.user as any)?.email;
            const userExist = await this.authService.signOut(email);

            await this.sessionService.remove(userExist?.userId, token);

            return {
                message: ResponseMessage.SIGN_OUT_SUCCESSFUL,
                anonimus: userExist,
            };
        } catch (err: any) {
            throw new InternalServerErrorException({
                error: ResponseMessage.NOT_FOUND,
                message: err.message,
            });
        }
    }

    @Public()
    @Post('auth/rescue-password')
    async rescuePassword(
        @Body() user: { email: string },
    ): Promise<{ message: string }> {
        try {
            const status = await this.authService.rescuePassword(user.email);
            return { message: ResponseMessage.RESCUES_PASSWORD };
        } catch (err: any) {
            throw new InternalServerErrorException({
                error: ResponseMessage.NOT_FOUND,
                message: err.message,
            });
        }
    }

    @Public()
    @Post('auth/recovery-password')
    async recoveryPassword(@Body() user: { password: string; uuid: string }) {
        try {
            const status = await this.authService.recoveryPassword(
                user.password,
                user.uuid,
            );

            return { message: ResponseMessage.UPDATE_SUCCESS_PASS };
        } catch (err: any) {
            throw new InternalServerErrorException({
                error: ResponseMessage.NOT_FOUND_EXPIRED_LINK,
                message: err.message,
            });
        }
    }

    @Public()
    @Post('auth/verify-account')
    async verifyAccount(@Body() user: { id: string }) {
        try {
            const status = await this.authService.verifyAccount(user.id);

            return { message: ResponseMessage.VERIFY_ACCOUNT };
        } catch (error) {
            throw new InternalServerErrorException({
                error: ResponseMessage.NOT_FOUND_EXPIRED_LINK,
                message: error.message,
            });
        }
    }

    @UseGuards(AuthGuard)
    @Put('auth/change-password')
    async changePassword(
        @Body() user: ChangePasswordDto,
        @Req() req: Request,
    ): Promise<{ message: string }> {
        try {
            const email = (req.user as any)?.email;
            const status = await this.authService.changePassword(user, email);
            return {
                message: status
                    ? ResponseMessage.PASSWORD_CHANGED
                    : ResponseMessage.PASSWORD_NOT_CHANGED,
            };
        } catch (err: unknown) {
            throw new InternalServerErrorException({
                error: ResponseMessage.NOT_FOUND,
                message: err,
            });
        }
    }

    @UseGuards(AuthGuard)
    @Put('auth/profile')
    async updateUser(
        @Body() user: UpdateUserDto,
        @Req() req: Request,
    ): Promise<{ message: string }> {
        try {
            const email = (req.user as any)?.email;
            const status = await this.authService.updateDetailUser(user, email);
            return {
                message: status
                    ? ResponseMessage.USER_UPDATED
                    : ResponseMessage.USER_NOT_UPDATED,
            };
        } catch (err: unknown) {
            throw new InternalServerErrorException({
                error: ResponseMessage.NOT_FOUND,
                message: err,
            });
        }
    }

    @UseGuards(AuthGuard)
    @Get('profile')
    @UseInterceptors(RemovePasswordInterceptor)
    async getMe(@Req() req: Request) {
        try {
            const email = (req.user as any)?.email;
            const user = await this.authService.getByEmail(email);
            return {
                message: ResponseMessage.USER_FOUND,
                user,
            };
        } catch (err: any) {
            throw new InternalServerErrorException({
                error: ResponseMessage.USER_NOT_FOUND,
                message: err.message,
            });
        }
    }

    @Public()
    @Get('auth/verify')
    async verify(@Req() req: Request) {
        try {
            const token = req.headers.authorization;
            if (!token) {
                throw new Error('Authorization token is missing');
            }
            const user = await this.authService.verifyToken(token);
            return {
                message: 'Token verified',
                user,
            };
        } catch (err: any) {
            throw new InternalServerErrorException({
                error: ResponseMessage.NOT_FOUND,
                message: err.message,
            });
        }
    }
}