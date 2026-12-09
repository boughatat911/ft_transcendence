
import {
    Injectable,
    BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Not, Repository, Brackets } from 'typeorm';

import { User } from '../users/user.Entity.js';
import { userType } from '../utils/enums.js';
import { Product } from '../product/entities/product.entity.js';
import { Organization } from '../organization/entities/organization.entity.js';
import { Sale } from '../sales/entities/sale.entity.js';
import { SaleStatus } from '../utils/enums.js';
import { PaymentMethod } from '../sales/payment-method.js';
import { SupportTicket } from '../help/entities/support-ticket.entity.js';

import {
    NotFoundException,
} from '@nestjs/common';
import { ContactMessage } from '../contact/entities/contact.entity.js';


@Injectable()
export class SuperAdminService {
    constructor(
        @InjectRepository(User)
        private readonly userRepo: Repository<User>,

        @InjectRepository(Product)
        private readonly productRepo: Repository<Product>,

        @InjectRepository(Organization)
        private readonly organizationRepo: Repository<Organization>,

        @InjectRepository(Sale)
        private readonly saleRepo: Repository<Sale>,

        @InjectRepository(SupportTicket)
        private readonly supportTicketRepository: Repository<SupportTicket>,

        @InjectRepository(ContactMessage)
        private readonly ContactMessageRepo: Repository<ContactMessage>,

    ) { }


    async getTickets() {
        const tickets = await this.supportTicketRepository
            .createQueryBuilder('ticket')
            .leftJoinAndSelect('ticket.user', 'user')
            .orderBy(
                `CASE
                WHEN ticket.priority = 'high' THEN 1
                WHEN ticket.priority = 'normal' THEN 2
                ELSE 3
            END`,
                'ASC',
            )
            .addOrderBy('ticket.created_at', 'DESC')
            .getMany();

        return {
            total: tickets.length,
            tickets,
        };
    }

    async getOverview() {
        const [
            totalOrganizations,
            totalUsers,
            totalProducts,
            paidSales,
            totalTickets,
            totalMessages,
        ] = await Promise.all([
            this.organizationRepo.count(),

            this.userRepo.count({
                where: {
                    role: Not(userType.SUPER_ADMIN),
                },
            }),

            this.productRepo.count(),

            this.saleRepo
                .createQueryBuilder('sale')
                .select('COUNT(*)', 'count')
                .addSelect('COALESCE(SUM(sale.total), 0)', 'revenue')
                .where('sale.status = :status', { status: 'paid' })
                .getRawOne(),

            this.supportTicketRepository.count(),

            this.ContactMessageRepo.count(),
        ]);

        return {
            message: 'Welcome to SellerFlow Super Admin',
            totalOrganizations,
            totalUsers,
            totalProducts,
            totalPaidSales: Number(paidSales.count),
            totalRevenue: Number(paidSales.revenue),
            totalTickets,
            totalMessages,
        };
    }

    async getOrganizations(page = 1, limit = 10, search = '') {
        page = Math.max(1, page);
        limit = Math.min(Math.max(1, limit), 100);

        const query = this.organizationRepo
            .createQueryBuilder('organization')
            .leftJoinAndSelect('organization.owner', 'owner')
        if (search.trim()) {
            query.where(
                'organization.organization_name ILIKE :search OR owner.FullName ILIKE :search OR owner.email ILIKE :search',
                { search: `%${search.trim()}%` },
            );
        }

        const [organizations, total] = await query
            .orderBy('organization.createDat', 'DESC')
            .skip((page - 1) * limit)
            .take(limit)
            .getManyAndCount();

        return {
            data: organizations.map((organization: Organization) => ({
                id: organization.id,
                name: organization.organization_name,
                city: organization.city,
                phoneNumber: organization.phoneNumber,
                createdAt: organization.createDat,
                owner: organization.owner
                    ? {
                        id: organization.owner.id,
                        name: organization.owner.FullName,
                        email: organization.owner.email,
                    }
                    : null,
            })),
            pagination: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit),
            },
        };
    }
    async getOrganizationById(id: number) {
        const organization = await this.organizationRepo.findOne({
            where: { id },
            relations: {
                owner: true,
            },
        });

        if (!organization) {
            throw new NotFoundException('Organization not found');
        }

        const [
            employees,
            products,
            sales,
        ] = await Promise.all([

            // Employees (excluding the organization owner)
            this.userRepo.count({
                where: {
                    organization_id: id,
                    id: Not(organization.ownerUserId),
                },
            }),

            // Products belonging to this organization's inventory
            this.productRepo
                .createQueryBuilder('product')
                .innerJoin('product.inventory', 'inventory')
                .where('inventory.organization_id = :id', { id })
                .getCount(),

            // Paid sales and revenue
            this.saleRepo
                .createQueryBuilder('sale')
                .select('COUNT(*)', 'count')
                .addSelect('COALESCE(SUM(sale.total), 0)', 'revenue')
                .where('sale.organization_id = :id', { id })
                .andWhere('sale.status = :status', { status: 'paid' })
                .getRawOne(),
        ]);

        return {
            id: organization.id,
            name: organization.organization_name,
            city: organization.city,
            address: organization.address,
            phoneNumber: organization.phoneNumber,
            createdAt: organization.createDat,

            owner: organization.owner
                ? {
                    id: organization.owner.id,
                    name: organization.owner.FullName,
                    email: organization.owner.email,
                }
                : null,

            stats: {
                employees,
                products,
                sales: Number(sales.count),
                revenue: Number(sales.revenue),
            },
        };
    }
    async approveTicket(id: number) {
        const ticket = await this.supportTicketRepository.findOne({ where: { id } });
        if (!ticket) {
            throw new NotFoundException('Ticket not found');
        }
        ticket.status = 'approved';
        await this.supportTicketRepository.save(ticket);
        return { message: 'Ticket approved successfully' };
    }

    async getUsers(
        page = 1,
        limit = 10,
        search = '',
        role = '',
    ) {
        page = Math.max(1, Math.floor(Number(page) || 1));
        limit = Math.min(100, Math.max(1, Math.floor(Number(limit) || 10)));

        // Validate the role filter
        if (role && !Object.values(userType).includes(role as userType)) {
            throw new BadRequestException('Invalid user role.');
        }

        const query = this.userRepo
            .createQueryBuilder('user')
            .leftJoinAndSelect('user.organization', 'organization')
            .where('user.role != :superAdmin', {
                superAdmin: userType.SUPER_ADMIN,
            });

        if (search.trim()) {
            query.andWhere(
                new Brackets((qb) => {
                    qb.where('user."FullName" ILIKE :search')
                        .orWhere('user.email ILIKE :search');
                }),
                { search: `%${search.trim()}%` },
            );
        }

        if (role) {
            query.andWhere('user.role = :role', { role });
        }

        const [users, total] = await query
            .orderBy('user.createDat', 'DESC')
            .skip((page - 1) * limit)
            .take(limit)
            .getManyAndCount();

        return {
            data: users.map((user) => ({
                id: user.id,
                FullName: user.FullName,
                email: user.email,
                phoneNumber: user.phoneNumber,
                role: user.role,

                isAccountVerified: user.isAccountVerified,

                profile_picture: user.profile_picture,

                lastseen: user.lastseen,

                organization: user.organization
                    ? {
                        id: user.organization.id,
                        name: user.organization.organization_name,
                    }
                    : null,

                createdAt: user.createDat,
                updatedAt: user.updateDat,
                removedAt: user.removed_at,
            })),
            pagination: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit),
            },
        };
    }
    async getUserById(id: number) {
        const user = await this.userRepo.findOne({
            where: { id },
            relations: {
                organization: true,
            },
            select: {
                id: true,
                FullName: true,
                email: true,
                phoneNumber: true,
                role: true,
                isAccountVerified: true,
                removed_at: true,
                organization_id: true,
                lastseen: true,
                createDat: true,
                updateDat: true,
                profile_picture: true,
                organization: {
                    id: true,
                    organization_name: true,
                    phoneNumber: true,
                    city: true,
                    address: true,
                    currency: true,
                    language: true,
                },
            },
        });

        if (!user) {
            throw new NotFoundException('User not found');
        }

        return user;
    }
}
