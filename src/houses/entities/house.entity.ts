import { Entity, PrimaryGeneratedColumn, Column, OneToOne, JoinColumn } from 'typeorm';
import { Tenant } from '../../tenants/entities/tenant.entity';

export enum HouseStatus {
  OCCUPIED = 'Occupied',
  VACANT = 'Vacant',
}

@Entity()
export class House {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column({ type: 'varchar', default: HouseStatus.VACANT })
  status: HouseStatus;

  @Column('decimal')
  rentAmount: number;

  @Column('int')
  bedrooms: number;

  @Column('int')
  bathrooms: number;

  @Column({ default: false })
  hasKitchen: boolean;

  @Column({ default: false })
  hasParking: boolean;

  @Column({ nullable: true })
  location: string;

  @Column({ nullable: true })
  district: string;

  @Column({ nullable: true })
  sector: string;

  @Column({ nullable: true })
  cell: string;

  @Column({ nullable: true })
  village: string;

  @Column('simple-array', { nullable: true })
  imageUrls: string[];

  @Column({ nullable: true })
  ownerName: string;

  @Column({ nullable: true })
  ownerPhone: string;

  @Column({ nullable: true })
  ownerIdCard: string;

  @OneToOne(() => Tenant, (tenant) => tenant.house, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn()
  tenant: Tenant | null;
}
