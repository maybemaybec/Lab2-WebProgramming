import * as path from 'path';
import { DataSource } from 'typeorm';
import { Gym } from './entities/Gym';
import { Sub } from './entities/Sub';
import { User } from './entities/User';

export const AppDataSource = new DataSource({
  type: 'sqlite',
  database: path.join(__dirname, '..', 'database.sqlite'),
  synchronize: true,
  logging: false,
  entities: [User, Gym, Sub],
});
