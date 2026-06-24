import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, UseInterceptors, UploadedFiles } from '@nestjs/common';
import { FilesInterceptor } from '@nestjs/platform-express';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { House, HouseStatus } from './houses/entities/house.entity';
import { Tenant } from './tenants/entities/tenant.entity';
import { Invoice, InvoiceStatus } from './invoices/entities/invoice.entity';
import { UtilityBill, UtilityType } from './utilities/entities/utility-bill.entity';
import { JwtAuthGuard } from './auth/jwt-auth.guard';
import { CloudinaryStorage } from 'multer-storage-cloudinary';
import cloudinary from './cloudinary';

const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: 'tura_houses',
    allowed_formats: ['jpg', 'png', 'jpeg', 'webp']
  } as any,
});

const documentStorage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: 'tura_tenants',
    allowed_formats: ['jpg', 'png', 'jpeg', 'webp', 'pdf'],
    resource_type: 'auto'
  } as any,
});

@UseGuards(JwtAuthGuard)
@Controller('api')
export class ApiController {
  constructor(
    @InjectRepository(House) private houseRepo: Repository<House>,
    @InjectRepository(Tenant) private tenantRepo: Repository<Tenant>,
    @InjectRepository(Invoice) private invoiceRepo: Repository<Invoice>,
    @InjectRepository(UtilityBill) private utilityRepo: Repository<UtilityBill>,
  ) {}

  @Get('dashboard')
  async getDashboardStats() {
    const totalHouses = await this.houseRepo.count();
    const activeTenants = await this.tenantRepo.count();
    const invoices = await this.invoiceRepo.find();
    
    const collectedRent = invoices.filter(i => i.status === InvoiceStatus.PAID).reduce((acc, curr) => acc + Number(curr.amount), 0);
    const pendingDues = invoices.filter(i => i.status === InvoiceStatus.UNPAID).reduce((acc, curr) => acc + Number(curr.amount), 0);

    const tenants = await this.tenantRepo.find({ relations: { house: true, invoices: true } });
    const overview = tenants.map(t => {
      const latestInvoice = t.invoices?.[0];
      return {
        tenantName: t.name,
        houseUnit: t.house ? t.house.name : 'Unassigned',
        rentConfig: t.house ? t.house.rentAmount : 0,
        invoiceStatus: latestInvoice ? latestInvoice.status : 'N/A'
      };
    });

    return { totalHouses, activeTenants, collectedRent, pendingDues, overview };
  }

  @Post('upload')
  @UseInterceptors(FilesInterceptor('images', 6, { storage }))
  async uploadImages(@UploadedFiles() files: Express.Multer.File[]) {
    const urls = files.map(file => file.path);
    return { urls };
  }

  @Post('upload-document')
  @UseInterceptors(FilesInterceptor('documents', 2, { storage: documentStorage }))
  async uploadDocuments(@UploadedFiles() files: Express.Multer.File[]) {
    const urls = files.map(file => file.path);
    return { urls };
  }

  @Get('houses')
  async getHouses() {
    return this.houseRepo.find({ relations: { tenant: true } });
  }

  @Post('houses')
  async createHouse(@Body() data: any) {
    const house = this.houseRepo.create(data);
    return this.houseRepo.save(house);
  }

  @Patch('houses/:id')
  async updateHouse(@Param('id') id: string, @Body() data: any) {
    await this.houseRepo.update(id, data);
    return this.houseRepo.findOne({ where: { id } });
  }

  @Delete('houses/:id')
  async deleteHouse(@Param('id') id: string) {
    await this.houseRepo.delete(id);
    return { deleted: true };
  }

  @Get('tenants')
  async getTenants() {
    return this.tenantRepo.find({ relations: { house: true } });
  }

  @Post('tenants')
  async createTenant(@Body() data: any) {
    const { houseId, ...tenantData } = data;
    const tenant = this.tenantRepo.create(tenantData);
    const savedTenant: any = await this.tenantRepo.save(tenant);

    if (houseId) {
      await this.houseRepo.update(houseId, { tenant: { id: savedTenant.id } as any, status: HouseStatus.OCCUPIED });
    }
    return savedTenant;
  }

  @Patch('tenants/:id')
  async updateTenant(@Param('id') id: string, @Body() data: any) {
    const { houseId, ...tenantData } = data;
    await this.tenantRepo.update(id, tenantData);
    
    if (houseId !== undefined) {
      const oldHouse = await this.houseRepo.findOne({ where: { tenant: { id } } });
      
      if (oldHouse && oldHouse.id !== houseId) {
        await this.houseRepo.update(oldHouse.id, { tenant: null, status: HouseStatus.VACANT });
      }

      if (houseId) {
        await this.houseRepo.update(houseId, { tenant: { id }, status: HouseStatus.OCCUPIED });
      } else if (oldHouse) {
        // If houseId is empty but there was an old house, free it
        await this.houseRepo.update(oldHouse.id, { tenant: null, status: HouseStatus.VACANT });
      }
    }

    return this.tenantRepo.findOne({ where: { id } });
  }

  @Delete('tenants/:id')
  async deleteTenant(@Param('id') id: string) {
    const house = await this.houseRepo.findOne({ where: { tenant: { id } } });
    if (house) {
      await this.houseRepo.update(house.id, { tenant: null, status: HouseStatus.VACANT });
    }
    
    await this.tenantRepo.delete(id);
    return { deleted: true };
  }

  @Get('invoices')
  async getInvoices() {
    return this.invoiceRepo.find({ relations: { tenant: true } });
  }

  @Post('invoices')
  async createInvoice(@Body() data: any) {
    const amount = Number(data.amount || 0);
    const paidAmount = Number(data.paidAmount || 0);
    const debtAmount = amount - paidAmount;
    
    let status = InvoiceStatus.UNPAID;
    if (paidAmount >= amount) status = InvoiceStatus.PAID;
    else if (paidAmount > 0) status = InvoiceStatus.PARTIAL;

    const payload = {
      ...data,
      amount,
      paidAmount,
      debtAmount,
      status,
      invoiceNumber: data.invoiceNumber || `INV-${Date.now()}`
    };

    const invoice = this.invoiceRepo.create(payload);
    return this.invoiceRepo.save(invoice);
  }

  @Patch('invoices/:id')
  async updateInvoice(@Param('id') id: string, @Body() data: any) {
    const invoice = await this.invoiceRepo.findOne({ where: { id } });
    if (!invoice) return null;

    const amount = data.amount !== undefined ? Number(data.amount) : Number(invoice.amount);
    const paidAmount = data.paidAmount !== undefined ? Number(data.paidAmount) : Number(invoice.paidAmount);
    const debtAmount = amount - paidAmount;

    let status = InvoiceStatus.UNPAID;
    if (paidAmount >= amount) status = InvoiceStatus.PAID;
    else if (paidAmount > 0) status = InvoiceStatus.PARTIAL;

    const payload = {
      ...data,
      amount,
      paidAmount,
      debtAmount,
      status
    };

    await this.invoiceRepo.update(id, payload);
    return this.invoiceRepo.findOne({ where: { id } });
  }

  @Delete('invoices/:id')
  async deleteInvoice(@Param('id') id: string) {
    await this.invoiceRepo.delete(id);
    return { deleted: true };
  }

  @Get('utilities')
  async getUtilities() {
    return this.utilityRepo.find({ relations: { house: true }, order: { dueDate: 'DESC' } });
  }

  @Post('utilities')
  async createUtility(@Body() data: any) {
    const { houseId, ...utilityData } = data;
    const utility = this.utilityRepo.create(utilityData as Partial<UtilityBill>);
    if (houseId) {
      utility.house = { id: houseId } as any;
    }
    return this.utilityRepo.save(utility);
  }

  @Patch('utilities/:id')
  async updateUtility(@Param('id') id: string, @Body() data: any) {
    const { houseId, ...utilityData } = data;
    await this.utilityRepo.update(id, utilityData);
    if (houseId !== undefined) {
      await this.utilityRepo.update(id, { house: houseId ? { id: houseId } as any : null });
    }
    return this.utilityRepo.findOne({ where: { id }, relations: { house: true } });
  }

  @Delete('utilities/:id')
  async deleteUtility(@Param('id') id: string) {
    await this.utilityRepo.delete(id);
    return { deleted: true };
  }
}
