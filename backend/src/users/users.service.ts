import { BadRequestException, ForbiddenException, Injectable, NotFoundException, UnauthorizedException, } from '@nestjs/common';
import { RegisterDto } from './dto/register.dto.js';
import { LoginDto } from './dto/login.dto.js';
import { IsNull, Repository } from 'typeorm';
import { User } from './user.Entity.js';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt'
import { GoogleOAuthContext, JWTpayloadtypes } from '../utils/types.js'
import { updateUserDto } from './dto/update-user.dto.js';
import { userType } from '../utils/enums.js';
import { AuthProvider, GoogleUser } from './auth.provider.js';
import { ResetPasswordDto } from './dto/reset-passwod.dto.js';
import { Logger } from '@nestjs/common';
import { CloudinaryService } from './cloudinary/cloudinary.service.js';
import type { Multer } from 'multer';
import { fileTypeFromBuffer } from 'file-type';
import { archiveUser } from './archive-user.js';
import { use } from 'passport';


@Injectable()
export class UsersService {
    private readonly logger = new Logger(UsersService.name);

    constructor(
        @InjectRepository(User)
        private readonly usersRepository: Repository<User>,

        private readonly authProvider: AuthProvider,

        private readonly cloudinaryService: CloudinaryService,
    ) { }
    async getOrganizationId(userId: number): Promise<number> {
        if (!Number.isSafeInteger(userId) || userId < 1) {
            throw new UnauthorizedException('Invalid user identity');
        }
        const user = await this.usersRepository.findOne({
            where: { id: userId },
            select: {
                id: true,
                organization_id: true,
            },
        });

        if (!user) {
            throw new UnauthorizedException('User not found');
        }

        if (user.organization_id === null || !Number.isSafeInteger(user.organization_id) || user.organization_id < 1) {
            throw new ForbiddenException('No organization assigned');
        }

        return user.organization_id;
    }

    public async Register(registerdto: RegisterDto) {
        return this.authProvider.Register(registerdto);
    }

    public async Login(loginDto: LoginDto) {
        return this.authProvider.Login(loginDto);
    }
    public async getcurrentUser(id: number){
        const user = await this.usersRepository.findOne({ where: { id, removed_at: IsNull() }});
        if (!user) throw new NotFoundException("user not found");
        return user;
    }


    public getall(): Promise<User[]> {
        return this.usersRepository.find();
    }

    public async update(id: number, updatedto: updateUserDto) {
        const { password, email, username } = updatedto;
        const user = await this.usersRepository.findOne({ where: { id } });
        if (!user) {
            throw new NotFoundException();
        }

        user.email = email ?? user?.email;
        if (password) {
            user.password = await bcrypt.hash(password, 12);
        }
        if (username)
            user.FullName = username ?? user.FullName;

        return this.usersRepository.save(user);
    }

    public async delete(id : number, payload: JWTpayloadtypes){
        if (id !== payload.id) throw new ForbiddenException("you can only delete your own account");
        const user = await this.getcurrentUser(id);
        if (user.id === payload.id || payload.usertype === userType.ADMIN) {
            await this.usersRepository.remove(user);
            return { message: "user deleted seccesfully" }
        }
        throw new ForbiddenException("access denied ,you are not allowed");
        if (user.role === userType.ADMIN) throw new ForbiddenException("owner cannot delete their account here");
        await this.usersRepository.manager.transaction((m) => archiveUser(m, user));
        return { message: "account deleted successfully" };

        // if (user.id === payload.id || payload.usertype === userType.ADMIN){
        //     await this.usersRepository.remove(user);
        //     return {message : "user deleted seccesfully"}
        // }
        // throw new ForbiddenException("access denied ,you are not allowed");
    }


    /**
     * 
     * @param userId id of the user flom the link 
     * @param verificationToken verification token from the link
     * @returns 
     */
    public async VerifyEmail(userId: number, verificationToken: string) {
        const user = await this.getcurrentUser(userId);
        if (user.verificationToken === null)
            throw new NotFoundException("there is no verification token");
        if (user.verificationToken !== verificationToken) {
            throw new BadRequestException("invalid link");
        }

        user.isAccountVerified = true;
        user.verificationToken = null;

        // create organization table and assigne his is to user.organizationId;

        await this.usersRepository.save(user);
        return { message: "you email has been verified, please log in in your account" }

    }

    /**
     * send reset password template
     * @param email email of the user
     * @returns a success message
     */
    public sendResetPassword(email: string) {
        return this.authProvider.sendResetPasswordLink(email);
    }

    /**
     * get reset password link
     * @param userId user id from the link
     * @param resetPasswordtoken reset password token from the link
     * @returns a success message
     */
    public getResetPassword(userId: number, resetPasswordtoken: string) {
        return this.authProvider.getResetPasswordLink(userId, resetPasswordtoken)
    }

    /**
     * reset the password
     * @param dto data for reset password
     * @returns a success message
     */
    public resetPassword(dto: ResetPasswordDto) {
        return this.authProvider.resetPassword(dto);
    }

    async googleLogin(googleUser: GoogleUser, context: GoogleOAuthContext) {

        const user = await this.authProvider.validadeGoogleUser(googleUser, context);

        return this.authProvider.generetGoogleToken(user);
    }

    // Lboghdady's avatar service
    async updateAvatar(userId: number, file: Express.Multer.File) {
        if (!file) {
            throw new BadRequestException('Please upload an image');
        }

        if (file.size > 5 * 1024 * 1024) {
            throw new BadRequestException('Image must be smaller than 5MB');
        }

        const fileType = await fileTypeFromBuffer(file.buffer);

        const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];

        if (!fileType || !allowedTypes.includes(fileType.mime)) {
            throw new BadRequestException('Invalid image format');
        }
        const user = await this.usersRepository.findOne({
            where: { id: userId },
        });

        if (!user) {
            throw new NotFoundException('User not found');
        }

        // Keep the previous image ID in case we need to delete it.
        const oldPublicId = user.profile_picture_public_id;

        // Upload the new image.
        const uploadedImage = await this.cloudinaryService.uploadAvatar(file);

        // Update database fields.
        user.profile_picture = uploadedImage.secure_url;
        user.profile_picture_public_id = uploadedImage.public_id;

        try {
            await this.usersRepository.save(user);
        } catch (error) {
            // Database update failed: remove the newly uploaded image.
            await this.cloudinaryService.deleteAvatar(uploadedImage.public_id);
            throw error;
        }

        if (oldPublicId) {
            try {
                await this.cloudinaryService.deleteAvatar(oldPublicId);
            } catch (error) {
                this.logger.error('Failed to delete previous avatar', error);
            }
        }

        return {
            message: 'Profile picture updated successfully',
            profile_picture: user.profile_picture,
        };
    }

    async deleteAvatar(userId: number) {
        const user = await this.usersRepository.findOne({
            where: { id: userId },
        });

        if (!user) {
            throw new NotFoundException('User not found');
        }

        if (!user.profile_picture) {
            throw new BadRequestException('No profile picture to delete');
        }

        const publicId = user.profile_picture_public_id;

        user.profile_picture = null as any;
        user.profile_picture_public_id = null as any;
        await this.usersRepository.save(user);

        if (publicId) {
            try {
                await this.cloudinaryService.deleteAvatar(publicId);
            } catch (error) {
                this.logger.error('Failed to delete avatar from Cloudinary', error);
            }
        }

        return { message: 'Profile picture deleted successfully' };
    }

}
