import { AppDataSource } from './data-source';
import { Gym } from './entities/Gym';
import { User } from './entities/User';

export async function runSeed(): Promise<void> {
  const users = AppDataSource.getRepository(User);
  const gyms = AppDataSource.getRepository(Gym);

  if ((await users.count()) === 0) {
    await users.save([
      users.create({ name: 'Олена Коваленко', phone: '+380501112233' }),
      users.create({ name: 'Ігор Петренко', phone: '+380672223344' }),
      users.create({ name: 'Марія Сидоренко', phone: '+380933334455' }),
    ]);
  }

  if ((await gyms.count()) === 0) {
    await gyms.save([
      gyms.create({
        name: 'Fitness Pro',
        address: 'вул. Хрещатик, 1, Київ',
      }),
      gyms.create({
        name: 'Sport Life',
        address: 'просп. Свободи, 15, Харків',
      }),
      gyms.create({
        name: 'Iron Gym',
        address: 'вул. Дерибасівська, 8, Одеса',
      }),
    ]);
  }
}
