import 'reflect-metadata';
import * as path from 'path';
import express from 'express';
import { AppError } from './AppError';
import { SubscriptionController } from './controllers/SubscriptionController';
import { AppDataSource } from './data-source';
import { errorHandler } from './middleware/errorHandler';
import { SubRepo } from './repositories/SubRepo';
import { runSeed } from './seed';
import { SubscriptionService } from './services/SubscriptionService';

async function main() {
  console.log('Підключення до бази…');
  await AppDataSource.initialize();
  await runSeed();

  const app = express();
  app.use(express.urlencoded({ extended: true }));
  app.use(express.static(path.join(__dirname, '..', 'public')));
  app.set('views', path.join(__dirname, '..', 'views'));
  app.set('view engine', 'ejs');

  const subSvc = new SubscriptionService(new SubRepo(AppDataSource));
  const subCtrl = new SubscriptionController(subSvc, AppDataSource);

  app.get('/', (_req, res) => {
    res.redirect('/subscriptions');
  });
  app.get('/subscriptions/new', subCtrl.newForm);
  app.get('/subscriptions', subCtrl.list);
  app.post('/subscriptions', subCtrl.create);
  app.get('/subscriptions/:id', subCtrl.detail);
  app.post('/subscriptions/:id/delete', subCtrl.remove);
  app.post('/subscriptions/:id', subCtrl.update);

  app.use((_req, _res, next) => {
    next(new AppError(404, 'Сторінку не знайдено'));
  });
  app.use(errorHandler);

  const port = Number(process.env.PORT) || 3000;
  const server = app.listen(port, () => {
    console.log(`Сервер слухає порт ${port}`);
    console.log(`http://localhost:${port}/subscriptions`);
  });
  server.on('error', (err: NodeJS.ErrnoException) => {
    if (err.code === 'EADDRINUSE') {
      console.error(`Порт ${port} зайнятий. Закрий інший процес або задай PORT=інший_номер`);
    } else {
      console.error('Помилка сервера:', err);
    }
    process.exit(1);
  });
}

main().catch((err) => {
  console.error('Не вдалося запустити додаток:', err);
  process.exit(1);
});
