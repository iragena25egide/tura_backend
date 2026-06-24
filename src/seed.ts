import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { getRepositoryToken } from '@nestjs/typeorm';
import { House, HouseStatus } from './houses/entities/house.entity';
import { Tenant } from './tenants/entities/tenant.entity';
import { Invoice, InvoiceStatus } from './invoices/entities/invoice.entity';
import { Repository } from 'typeorm';

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(AppModule);

  const houseRepository = app.get<Repository<House>>(getRepositoryToken(House));
  const tenantRepository = app.get<Repository<Tenant>>(getRepositoryToken(Tenant));
  const invoiceRepository = app.get<Repository<Invoice>>(getRepositoryToken(Invoice));

  console.log('Seeding data...');

  // Create 5 houses
  const housesData = [
    { name: 'Villa Gacuriro 1', rentAmount: 850000, status: HouseStatus.VACANT, bedrooms: 4, bathrooms: 3 },
    { name: 'Kibagabaga Apartment A1', rentAmount: 450000, status: HouseStatus.VACANT, bedrooms: 2, bathrooms: 2 },
    { name: 'Nyarutarama Mansion', rentAmount: 1200000, status: HouseStatus.VACANT, bedrooms: 5, bathrooms: 4 },
    { name: 'Remera Studio', rentAmount: 150000, status: HouseStatus.VACANT, bedrooms: 1, bathrooms: 1 },
    { name: 'Kacyiru Office Space', rentAmount: 600000, status: HouseStatus.VACANT, bedrooms: 0, bathrooms: 2 },
  ];

  const houses = [];
  for (const h of housesData) {
    const house = await houseRepository.save(houseRepository.create(h));
    houses.push(house);
  }

  // Create 5 tenants and link to houses
  const tenantsData = [
    { name: 'Jean Paul Mugabo', email: 'jean.paul@example.com', phone: '0788123456', idNumber: '1199080000000000' },
    { name: 'Marie Claire Uwimana', email: 'marie.claire@example.com', phone: '0788654321', idNumber: '1199580000000000' },
    { name: 'Eric Nshimiyimana', email: 'eric.n@example.com', phone: '0788111222', idNumber: '1198580000000000' },
    { name: 'Alice Mutoni', email: 'alice.m@example.com', phone: '0788333444', idNumber: '1199280000000000' },
    { name: 'David Rukundo', email: 'david.r@example.com', phone: '0788555666', idNumber: '1199880000000000' },
  ];

  const tenants = [];
  for (let i = 0; i < tenantsData.length; i++) {
    const house = houses[i];
    const tenantPayload = { ...tenantsData[i] };
    const tenant = await tenantRepository.save(tenantRepository.create(tenantPayload));
    
    // Link tenant to house
    house.tenant = tenant;
    house.status = HouseStatus.OCCUPIED;
    await houseRepository.save(house);
    
    tenants.push(tenant);
  }

  // Create 5 invoices
  const invoicesData = [
    { invoiceNumber: 'INV-001', tenant: tenants[0], amount: 850000, status: InvoiceStatus.PAID, dueDate: new Date(new Date().setDate(new Date().getDate() + 5)).toISOString().split('T')[0] },
    { invoiceNumber: 'INV-002', tenant: tenants[1], amount: 450000, status: InvoiceStatus.UNPAID, dueDate: new Date(new Date().setDate(new Date().getDate() + 2)).toISOString().split('T')[0] },
    { invoiceNumber: 'INV-003', tenant: tenants[2], amount: 1200000, status: InvoiceStatus.PAID, dueDate: new Date(new Date().setDate(new Date().getDate() - 5)).toISOString().split('T')[0] },
    { invoiceNumber: 'INV-004', tenant: tenants[3], amount: 150000, status: InvoiceStatus.UNPAID, dueDate: new Date(new Date().setDate(new Date().getDate() + 10)).toISOString().split('T')[0] },
    { invoiceNumber: 'INV-005', tenant: tenants[4], amount: 600000, status: InvoiceStatus.UNPAID, dueDate: new Date(new Date().setDate(new Date().getDate() - 2)).toISOString().split('T')[0] },
  ];

  for (const inv of invoicesData) {
    await invoiceRepository.save(invoiceRepository.create(inv));
  }

  console.log('Database seeded successfully!');
  await app.close();
}

bootstrap();
