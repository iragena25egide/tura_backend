import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
import { House } from '../../houses/entities/house.entity';

export enum UtilityType {
  WATER = 'Water',
  ELECTRICITY = 'Electricity',
  INTERNET = 'Internet',
  TRASH = 'Trash Collection'
}

export enum UtilityStatus {
  PENDING = 'Pending',
  PAID = 'Paid'
}

@Entity()
export class UtilityBill {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar' })
  type: UtilityType;

  @Column('decimal')
  amount: number;

  @Column({ type: 'date', nullable: true })
  dueDate: string;

  @Column({ nullable: true })
  description: string;

  @Column({ type: 'varchar', default: UtilityStatus.PENDING })
  status: UtilityStatus;

  @ManyToOne(() => House, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn()
  house: House;
}
