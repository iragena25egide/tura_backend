import { Entity, PrimaryGeneratedColumn, Column, ManyToOne } from 'typeorm';
import { Tenant } from '../../tenants/entities/tenant.entity';

export enum InvoiceStatus {
  PAID = 'Paid',
  PARTIAL = 'Partial',
  UNPAID = 'Unpaid',
}

@Entity()
export class Invoice {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ nullable: true })
  invoiceNumber: string;

  @Column('decimal')
  amount: number;

  @Column('decimal', { default: 0 })
  paidAmount: number;

  @Column('decimal', { default: 0 })
  debtAmount: number;

  @Column({ type: 'varchar', default: InvoiceStatus.UNPAID })
  status: InvoiceStatus;

  @ManyToOne(() => Tenant, (tenant) => tenant.invoices, { onDelete: 'CASCADE' })
  tenant: Tenant;

  @Column({ type: 'date', nullable: true })
  dueDate: string;
}
