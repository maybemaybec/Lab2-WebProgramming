import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  RelationId,
} from 'typeorm';
import { Gym } from './Gym';
import { User } from './User';

export enum Kind {
  month = 'monthly',
  year = 'yearly',
}

@Entity('subs')
export class Sub {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: 'simple-enum', enum: Kind })
  kind!: Kind;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  price!: string;

  @Column({ type: 'date' })
  start!: Date;

  @Column({ type: 'date' })
  end!: Date;

  @ManyToOne(() => User, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'userId' })
  user!: User;

  @RelationId((s: Sub) => s.user)
  userId!: number;

  @ManyToOne(() => Gym, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'gymId' })
  gym!: Gym;

  @RelationId((s: Sub) => s.gym)
  gymId!: number;
}
