import type { SubRepo } from '../repositories/SubRepo';
import { Kind, Sub } from '../entities/Sub';
import type { Gym } from '../entities/Gym';
import type { User } from '../entities/User';

export type CreateSubInput = {
  kind: Kind;
  price: string;
  start: Date;
  end: Date;
  userId: number;
  gymId: number;
};

export type UpdateSubInput = {
  kind?: Kind;
  price?: string;
  start?: Date;
  end?: Date;
  userId?: number;
  gymId?: number;
};

export class SubscriptionService {
  constructor(private readonly repo: SubRepo) {}

  private checkDates(start: Date, end: Date): void {
    const a = new Date(start);
    const b = new Date(end);
    if (Number.isNaN(a.getTime()) || Number.isNaN(b.getTime())) {
      throw new Error('Invalid dates');
    }
    a.setHours(0, 0, 0, 0);
    b.setHours(0, 0, 0, 0);
    if (a.getTime() > b.getTime()) {
      throw new Error('Start date must be before or equal to end date');
    }
  }

  list(): Promise<Sub[]> {
    return this.repo.find();
  }

  byId(id: number): Promise<Sub | null> {
    return this.repo.findById(id);
  }

  async create(input: CreateSubInput): Promise<Sub> {
    this.checkDates(input.start, input.end);
    const row = new Sub();
    row.kind = input.kind;
    row.price = input.price;
    row.start = input.start;
    row.end = input.end;
    row.user = { id: input.userId } as User;
    row.gym = { id: input.gymId } as Gym;
    return this.repo.save(row);
  }

  async update(id: number, patch: UpdateSubInput): Promise<Sub> {
    const row = await this.repo.findById(id);
    if (!row) {
      throw new Error('Not found');
    }
    const start = patch.start ?? row.start;
    const end = patch.end ?? row.end;
    this.checkDates(start, end);
    if (patch.kind !== undefined) row.kind = patch.kind;
    if (patch.price !== undefined) row.price = patch.price;
    if (patch.start !== undefined) row.start = patch.start;
    if (patch.end !== undefined) row.end = patch.end;
    if (patch.userId !== undefined) {
      row.user = { id: patch.userId } as User;
    }
    if (patch.gymId !== undefined) {
      row.gym = { id: patch.gymId } as Gym;
    }
    return this.repo.save(row);
  }

  async delete(id: number): Promise<void> {
    const row = await this.repo.findById(id);
    if (!row) {
      throw new Error('Not found');
    }
    await this.repo.delete(id);
  }
}
