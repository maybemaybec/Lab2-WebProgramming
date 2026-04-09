import { DataSource, type Repository } from 'typeorm';
import { Sub } from '../entities/Sub';

export class SubRepo {
  private readonly r: Repository<Sub>;

  constructor(ds: DataSource) {
    this.r = ds.getRepository(Sub);
  }

  save(row: Sub): Promise<Sub> {
    return this.r.save(row);
  }

  find(): Promise<Sub[]> {
    return this.r.find({ relations: ['user', 'gym'] });
  }

  findById(id: number): Promise<Sub | null> {
    return this.r.findOne({ where: { id }, relations: ['user', 'gym'] });
  }

  async delete(id: number): Promise<void> {
    await this.r.delete(id);
  }
}
