import type { NextFunction, Request, Response } from 'express';
import type { DataSource } from 'typeorm';
import { AppError, MSG_CHECK_INPUT } from '../AppError';
import { Gym } from '../entities/Gym';
import { Kind } from '../entities/Sub';
import { User } from '../entities/User';
import type { SubscriptionService } from '../services/SubscriptionService';

export class SubscriptionController {
  constructor(
    private readonly svc: SubscriptionService,
    private readonly ds: DataSource,
  ) {}

  private async options() {
    const [users, gyms] = await Promise.all([
      this.ds.getRepository(User).find(),
      this.ds.getRepository(Gym).find(),
    ]);
    return { users, gyms };
  }

  private parseKind(raw: string): Kind {
    if (raw === Kind.year || raw === 'yearly') return Kind.year;
    if (raw === Kind.month || raw === 'monthly') return Kind.month;
    throw new Error('Невірний тип абонемента');
  }

  private parseIds(b: Record<string, string>) {
    const userId = Number(b.userId);
    const gymId = Number(b.gymId);
    if (!Number.isFinite(userId) || !Number.isFinite(gymId)) {
      throw new Error('Оберіть відвідувача та зал');
    }
    return { userId, gymId };
  }

  private validatePrice(raw: string | undefined): string {
    const t = (raw ?? '').trim();
    if (!/^\d+(\.\d{1,2})?$/.test(t)) {
      throw new AppError(400, MSG_CHECK_INPUT);
    }
    return t;
  }

  list = async (
    _req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const subs = await this.svc.list();
      res.render('subscriptions/list', { subs });
    } catch (e) {
      next(e);
    }
  };

  newForm = async (
    _req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const { users, gyms } = await this.options();
      res.render('subscriptions/form', {
        title: 'Новий абонемент',
        action: '/subscriptions',
        sub: null,
        users,
        gyms,
        error: null,
      });
    } catch (e) {
      next(e);
    }
  };

  create = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    const b = req.body as Record<string, string>;
    try {
      const price = this.validatePrice(b.price);
      const ids = this.parseIds(b);
      await this.svc.create({
        kind: this.parseKind(b.kind ?? ''),
        price,
        start: new Date(b.start ?? ''),
        end: new Date(b.end ?? ''),
        userId: ids.userId,
        gymId: ids.gymId,
      });
      res.redirect('/subscriptions');
    } catch (err) {
      if (err instanceof AppError) {
        next(err);
        return;
      }
      const msg = err instanceof Error ? err.message : 'Помилка';
      try {
        const { users, gyms } = await this.options();
        res.render('subscriptions/form', {
          title: 'Новий абонемент',
          action: '/subscriptions',
          sub: null,
          users,
          gyms,
          error: msg,
        });
      } catch (e) {
        next(e);
      }
    }
  };

  detail = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const id = Number(req.params.id);
      if (!Number.isFinite(id)) {
        throw new AppError(400, MSG_CHECK_INPUT);
      }
      const sub = await this.svc.byId(id);
      if (!sub) {
        throw new AppError(404, 'Абонемент не знайдено');
      }
      const { users, gyms } = await this.options();
      res.render('subscriptions/form', {
        title: `Абонемент №${id}`,
        action: `/subscriptions/${id}`,
        sub,
        users,
        gyms,
        error: null,
      });
    } catch (e) {
      next(e);
    }
  };

  update = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    const id = Number(req.params.id);
    const b = req.body as Record<string, string>;
    if (!Number.isFinite(id)) {
      next(new AppError(400, MSG_CHECK_INPUT));
      return;
    }
    try {
      const price = this.validatePrice(b.price);
      const ids = this.parseIds(b);
      await this.svc.update(id, {
        kind: this.parseKind(b.kind ?? ''),
        price,
        start: new Date(b.start ?? ''),
        end: new Date(b.end ?? ''),
        userId: ids.userId,
        gymId: ids.gymId,
      });
      res.redirect(`/subscriptions/${id}`);
    } catch (err) {
      if (err instanceof AppError) {
        next(err);
        return;
      }
      const msg = err instanceof Error ? err.message : 'Помилка';
      try {
        const sub = await this.svc.byId(id);
        if (!sub) {
          next(new AppError(404, 'Абонемент не знайдено'));
          return;
        }
        const { users, gyms } = await this.options();
        res.render('subscriptions/form', {
          title: `Абонемент №${id}`,
          action: `/subscriptions/${id}`,
          sub,
          users,
          gyms,
          error: msg,
        });
      } catch (e) {
        next(e);
      }
    }
  };

  remove = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    const id = Number(req.params.id);
    if (!Number.isFinite(id)) {
      next(new AppError(400, MSG_CHECK_INPUT));
      return;
    }
    try {
      await this.svc.delete(id);
      res.redirect('/subscriptions');
    } catch (err) {
      if (err instanceof Error && err.message === 'Not found') {
        next(new AppError(404, 'Абонемент не знайдено'));
        return;
      }
      next(err);
    }
  };
}
