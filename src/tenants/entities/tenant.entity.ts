import { Entity, PrimaryGeneratedColumn, Column, OneToOne, OneToMany } from 'typeorm';
import { House } from '../../houses/entities/house.entity';
import { Invoice } from '../../invoices/entities/invoice.entity';

@Entity()
export class Tenant {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column()
  email: string;

  @Column({ nullable: true })
  phone: string;

  @Column({ nullable: true })
  idCard: string;

  @Column({ nullable: true })
  gender: string;

  @Column({ nullable: true })
  maritalStatus: string;

  @Column({ type: 'int', nullable: true })
  occupantsCount: number;

  @Column({ nullable: true })
  job: string;

  @Column({ nullable: true })
  idFileUrl: string;

  @Column({ nullable: true })
  agreementFileUrl: string;

  @OneToOne(() => House, (house) => house.tenant)
  house: House;

  @OneToMany(() => Invoice, (invoice) => invoice.tenant)
  invoices: Invoice[];
}
