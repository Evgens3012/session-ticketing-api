import { Body, Controller, Get, NotFoundException, Param, ParseIntPipe, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { PrismaService } from '../prisma/prisma.service';
import { CreateSessionDto } from './dto/create-session.dto';

@ApiTags('sessions')
@Controller('sessions')
export class SessionsController {
  constructor(private prisma: PrismaService) {}

  // Получить список всех сеансов с количеством занятых мест
  @Get()
  async list() {
    const sessions = await this.prisma.event.findMany({
      select: { id: true, name: true, totalSeats: true },
      orderBy: { id: 'asc' },
    });

    const grouped = await this.prisma.booking.groupBy({
      by: ['eventId'],
      _count: { _all: true },
    });

    const countMap = new Map(grouped.map((g) => [g.eventId, g._count._all]));

    return sessions.map((s) => {
      const booked = Number(countMap.get(s.id) ?? 0);
      const totalSeats = Number(s.totalSeats);
      const remaining = totalSeats - booked;

      return {
        id: s.id,
        title: s.name,
        capacity: totalSeats,
        booked,
        remaining,
      };
    });
  }

  // Создать новый сеанс
  @Post()
  async create(@Body() dto: CreateSessionDto) {
    const created = await this.prisma.event.create({
      data: { name: dto.title, totalSeats: dto.capacity },
      select: { id: true, name: true, totalSeats: true },
    });

    return {
      id: created.id,
      title: created.name,
      capacity: Number(created.totalSeats),
    };
  }

  // Проверить доступные места
  @Get(':id/availability')
  async availability(@Param('id', ParseIntPipe) id: number) {
    const session = await this.prisma.event.findUnique({
      where: { id },
      select: { id: true, totalSeats: true },
    });

    if (!session) throw new NotFoundException('session_not_found');

    const booked = await this.prisma.booking.count({ where: { eventId: id } });
    const totalSeats = Number(session.totalSeats);
    const remaining = totalSeats - Number(booked);

    return {
      session_id: session.id,
      capacity: totalSeats,
      booked: Number(booked),
      remaining,
    };
  }
}
