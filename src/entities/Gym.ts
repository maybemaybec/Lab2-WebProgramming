import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('gyms')
export class Gym {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: 'varchar', length: 255 })
  name!: string;

  @Column({ type: 'varchar', length: 500 })
  address!: string;
}
