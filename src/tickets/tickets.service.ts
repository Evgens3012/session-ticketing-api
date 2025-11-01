import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class TicketsService {
  constructor(private prisma: PrismaService) {}

  // Оформить билет
  async reserve(sessionId: number, userCode: string) {
    return this.prisma.$transaction(async (tx) => {
      // Блокируем строку события/сеанса, чтобы избежать овербукинга
      const rows = await tx.$queryRaw<{ id: number; total_seats: number }[]>`
        SELECT "id", "totalSeats" AS total_seats
        FROM "Event"
        WHERE "id" = ${sessionId}
        FOR UPDATE
      `;
      if (rows.length === 0) throw new NotFoundException('session_not_found');

      const totalSeats = rows[0].total_seats;

      // Сколько уже оформлено билетов на сеанс
      const booked = await tx.booking.count({ where: { eventId: sessionId } });
      if (booked >= totalSeats) throw new ConflictException('sold_out');

      // Пытаемся создать билет; уникальный индекс (eventId, userId) даёт already_booked
      try {
        return await tx.booking.create({
          data: { eventId: sessionId, userId: userCode },
          select: { id: true, eventId: true, userId: true, createdAt: true },
        });
      } catch (e: any) {
        if (e?.code === 'P2002') throw new ConflictException('already_booked');
        throw e;
      }
    });
  }

  // Отмена билета
  async cancel(id: number) {
    const existed = await this.prisma.booking.findUnique({ where: { id } });
    if (!existed) throw new NotFoundException('ticket_not_found');
    await this.prisma.booking.delete({ where: { id } });
  }

  // Обновление билета (смена userCode)
  async update(id: number, data: { user_id?: string }) {
    const existed = await this.prisma.booking.findUnique({
      where: { id },
      select: { id: true, eventId: true, userId: true, createdAt: true },
    });
    if (!existed) throw new NotFoundException('ticket_not_found');

    const nextUser = data.user_id ?? existed.userId;
    if (nextUser === existed.userId) return existed;

    try {
      return await this.prisma.booking.update({
        where: { id },
        data: { userId: nextUser },
        select: { id: true, eventId: true, userId: true, createdAt: true },
      });
    } catch (e: any) {
      if (e?.code === 'P2002') throw new ConflictException('already_booked');
      throw e;
    }
  }
}
