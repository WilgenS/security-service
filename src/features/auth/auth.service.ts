import { Injectable, NotFoundException, Inject, UnauthorizedException } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { SignUpDto } from './dto/sign-up.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { v4 as uuidv4 } from 'uuid';
import { SignThirdDto } from './dto/sign-third.dto';
import { ResponseMessage } from 'src/common/enum/response.enum';
import { LogInDto } from './dto/login.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import { User } from './entities/user.entity';
import { LoginProvider } from './entities/login-provider.entity';
import { UpdateUserDto } from './dto/update-user.dto';
import { TokenService } from '../tokens/tokens.service';

@Injectable()
export class AuthService {
    constructor(
        @InjectRepository(User)
        private readonly repositoryUser: Repository<User>,
        @InjectRepository(LoginProvider)
        private loginProviderRepository: Repository<LoginProvider>,
        private jwtService: JwtService,
        private tokenService: TokenService,
        @Inject('NOTIFICATIONS_SERVICE') private client: ClientProxy,
    ) { }

    async signUp(user: SignUpDto) {
        try {
            const providerKey = process.env.DEFAULT_PROVIDER_KEY ?? '';
            const provider = await this.loginProviderRepository.findOne({
                where: { key: providerKey },
            });

            user.providerId = provider?.id ?? 1;

            const userExist = await this.repositoryUser.findOne({
                where: { email: user.email },
            });

            if (userExist) throw new Error('User already exists');

            const saltRounds = parseInt(process.env.SALT_ROUNDS || '10');
            await bcrypt.genSalt(saltRounds).then(async (salt: any) => {
                const hash = bcrypt.hashSync(user.password, salt);
                user.password = hash;
            });

            user.image = user.image ?? process.env.DEFAULT_IMAGE;
            const newUser = await this.repositoryUser.create(user);
            await this.repositoryUser.save(newUser);
            const {
                id,
                password,
                birthdate,
                genderId,
                createdAt,
                updatedAt,
                ...newUserWithoutSensitiveInfo
            } = newUser;

            const token = await this.jwtService.signAsync({
                jwtid: uuidv4(),
                sub: newUserWithoutSensitiveInfo,
            });

            return {
                user: {
                    ...newUserWithoutSensitiveInfo,
                    provider: providerKey ?? '',
                },
                token,
                userId: id,
            };
        } catch (error) {
            throw new Error(error);
        }
    }

    async signThirdParty(user: SignThirdDto) {
        try {
            const provider = await this.loginProviderRepository.findOne({
                where: { key: user.provider },
            });

            if (!provider) {
                throw new Error('Provider not found');
            }
            user.providerId = provider.id;

            const userExist = await this.repositoryUser.findOne({
                where: { email: user.email },
                relations: ['provider'],
            });
            if (!userExist) {
                const newUser = this.repositoryUser.create({
                    email: user.email,
                    name: user.name,
                    lastName: user.lastName,
                    phone: user.phone,
                    image: user.image,
                    active: true,
                    providerId: user.providerId,
                });
                await this.repositoryUser.save(newUser);
                const {
                    id,
                    password,
                    birthdate,
                    genderId,
                    createdAt,
                    updatedAt,
                    ...newUserWithoutSensitiveInfo
                } = newUser;

                const newUserWithOut = {
                    ...newUserWithoutSensitiveInfo,
                    provider: user.provider,
                };

                const token = await this.jwtService.signAsync({
                    jwtid: uuidv4(),
                    sub: newUserWithOut,
                });

                return { user: newUserWithOut, token, userId: id };
            }

            const {
                id,
                password,
                birthdate,
                genderId,
                createdAt,
                updatedAt,
                ...newUserWithoutSensitiveInfo
            } = userExist;

            const userWithOut = {
                ...newUserWithoutSensitiveInfo,
                provider: userExist?.provider?.key ?? user.provider,
            };
            const token = await this.jwtService.signAsync({
                jwtid: uuidv4(),
                sub: userWithOut,
            });

            return { user: userWithOut, token, userId: id };
        } catch (error) {
            throw new Error(error);
        }
    }

    async signIn(credentials: LogInDto) {
        try {
            const user = await this.repositoryUser.findOne({
                where: {
                    email: credentials.email,
                    isGuest: 0,
                },
                relations: ['provider'],
            });

            if (!user) throw new NotFoundException(ResponseMessage.USER_NOT_FOUND);
            if (!user.active) throw new Error(ResponseMessage.USER_NOT_ACTIVE);
            if (!user.verifyAccount)
                throw new Error(ResponseMessage.USER_NOT_VERIFIED);

            const comparePass = await bcrypt.compare(
                credentials.password,
                user.password,
            );
            if (!comparePass) throw new Error('Invalid password');

            const {
                id: userID,
                password,
                birthdate,
                genderId,
                createdAt,
                updatedAt,
                ...newUserWithoutSensitiveInfo
            } = user;
            const providerKey = process.env.DEFAULT_PROVIDER_KEY ?? '';

            const userWithOut = {
                ...newUserWithoutSensitiveInfo,
                provider: user?.provider?.key ?? providerKey,
            };

            if (user?.provider && userWithOut.provider) {
                const provider = await this.loginProviderRepository.findOne({
                    where: [{ key: providerKey }, { id: 1 }],
                });
                userWithOut.provider = provider?.key ?? '';
            }

            const token = await this.jwtService.signAsync({
                jwtid: uuidv4(),
                sub: userWithOut,
            });

            return {
                user: userWithOut,
                userID,
                token,
            };
        } catch (error) {
            throw new Error(error);
        }
    }

    async signOut(email: string) {
        try {
            const userExist = await this.repositoryUser.findOne({
                where: { email: email },
            });
            if (!userExist) throw new Error(ResponseMessage.USER_NOT_FOUND);

            const { user, token } = await this.getUserAnonimus();

            return { user, userId: userExist.id, token };
        } catch (error) {
            throw new Error(error);
        }
    }


    async changePassword(password: ChangePasswordDto, email: string) {
        try {
            const userExist = await this.repositoryUser.findOne({
                where: { email },
            });
            if (!userExist) throw new Error('User not found');

            const comparePass = await bcrypt.compare(
                password.oldPassword,
                userExist.password,
            );

            if (!comparePass) throw new Error('Invalid old password');
            const newPassword = await this.getPassword(password.newPassword);

            await this.repositoryUser.update({ email }, { password: newPassword });
            return true;
        } catch (error) {
            throw new Error(error);
        }
    }

    async rescuePassword(email: string) {
        try {
            const user = await this.repositoryUser.findOne({ where: { email } });
            if (!user) throw new Error('User not found');

            if (!user.verifyAccount) throw new Error('User not verified');

            const uuid = uuidv4();
            const sendInfo = {
                customer: `${user.name} ${user.lastName}`,
                email: user.email,
                link: `${process.env.FRONTEND_URL}/recover-pass/${uuid}`,
                id: uuid,
            };


            this.tokenService.create({
                token: uuid,
                userId: user.id
            });

            this.client.emit('send_email', { templateId: 1, info: sendInfo });

            return true;
        } catch (error) {
            throw new Error(error);
        }
    }

    async recoveryPassword(password: string, id: string) {
        try {

            const token = await this.tokenService.findByToken(id);

            if (!token) throw new Error('Id not found');

            const userInfo = await this.repositoryUser.findOneBy({ id: token.userId })

            const newPassword = await this.getPassword(password);

            return this.repositoryUser.update(
                { email: userInfo?.email },
                { password: newPassword },
            );
        } catch (error) {
            throw new Error(error);
        }
    }


    async requestVerifyAccount(email: string) {
        try {
            const user = await this.repositoryUser.findOne({ where: { email } });
            if (!user) throw new Error('User not found');

            await this.tokenService.create({
                userId: user.id,
                token: uuidv4(),
            });
            const uuid = uuidv4();

            const sendInfo = {
                customer: `${user.name} ${user.lastName}`,
                email: user.email,
                link: `${process.env.FRONTEND_URL}/verify-account/${uuid}`,
                id: uuid,
            };

            this.client.emit('send_email', { templateId: 3, info: sendInfo });

            return true;
        } catch (error) {
            throw new Error(error);
        }
    }

    private async getUserAnonimus() {
        try {
            const isGuestUser = await this.repositoryUser.findOne({
                where: { isGuest: 1 },
            });

            if (!isGuestUser) {
                throw new NotFoundException(ResponseMessage.USER_NOT_FOUND);
            }

            const {
                id,
                password,
                active,
                createdAt,
                updatedAt,
                ...newUserWithoutSensitiveInfo
            } = isGuestUser;

            const token = await this.jwtService.signAsync({
                jwtid: uuidv4(),
                sub: newUserWithoutSensitiveInfo,
            });
            return {
                user: newUserWithoutSensitiveInfo,
                token,
            };
        } catch (error) {
            throw new Error(error);
        }
    }



    async verifyAccount(id: string) {
        try {
            const token = await this.tokenService.findByToken(id);
            if (!token) throw new Error('Token not found');

            const now = new Date();
            if (token.usedAt) {
                throw new Error('Token already used');
            }

            if (now > token.expiredAt) {
                throw new Error('Token expired');
            }
            const user = await this.repositoryUser.findOne({ where: { id: token.userId } });
            if (!user) throw new Error('User not found');

            await this.tokenService.update(token.id, { usedAt: now })

            return await this.repositoryUser.update(
                { email: user.email },
                { verifyAccount: true },
            );
        } catch (error) {
            throw new Error(error);
        }
    }

    async updateDetailUser(user: UpdateUserDto, email: string) {
        try {
            await this.repositoryUser.update({ email }, user);
            return user;
        } catch (error) {
            throw new Error(error);
        }
    }

    async getByEmail(email: string) {
        try {
            const res = await this.repositoryUser.findOne({ where: { email } });
            if (!res) throw new Error(ResponseMessage.USER_NOT_FOUND);
            const {
                id,
                password,
                createdAt,
                updatedAt,
                ...newUserWithoutSensitiveInfo
            } = res;

            return newUserWithoutSensitiveInfo;
        } catch (error) {
            throw new Error(error);
        }
    }

    async verifyToken(authToken: string) {
        try {
            const token = this.extractTokenFromHeader(authToken);
            if (!token) {
                throw new UnauthorizedException();
            }

            const { sub: user } = await this.jwtService.verifyAsync(token, {
                secret: process.env.JWT_SECRET_KEY,
            });

            if (!user) {
                throw new UnauthorizedException();
            }

            return user;
        } catch (error) {
            const { user, token } = await this.getUserAnonimus();
            return {
                ...user,
                token,
            };
        }
    }

    private extractTokenFromHeader(authorization: string): string | undefined {
        const [type, token] = authorization?.split(' ') ?? [];
        return type === 'Bearer' ? token : undefined;
    }

    private async getPassword(password: string) {
        const saltRounds = parseInt(process.env.SALT_ROUNDS || "10");
        const newPassword = await bcrypt
            .genSalt(saltRounds)
            .then(async (salt: any) => {
                const hash = bcrypt.hashSync(password, salt);
                return hash;
            });

        return newPassword;
    }


}
