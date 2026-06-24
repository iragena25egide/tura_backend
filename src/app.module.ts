import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { House } from './houses/entities/house.entity';
import { Tenant } from './tenants/entities/tenant.entity';
import { Invoice } from './invoices/entities/invoice.entity';
import { UtilityBill } from './utilities/entities/utility-bill.entity';
import { User } from './users/entities/user.entity';
import { ApiController } from './api.controller';
import { UsersModule } from './users/users.module';
import { AuthModule } from './auth/auth.module';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'postgres',
      url: process.env.DATABASE_URL,
      entities: [House, Tenant, Invoice, UtilityBill, User],
      synchronize: true, // For MVP only
      ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
    }),
    TypeOrmModule.forFeature([House, Tenant, Invoice, UtilityBill]),
    UsersModule,
    AuthModule,
  ],
  controllers: [ApiController],
  providers: [],
})
export class AppModule {}
