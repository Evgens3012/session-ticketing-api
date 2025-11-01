import { Module } from '@nestjs/common';
import { PrismaModule } from './prisma/prisma.module';
import { TicketsModule } from './tickets/tickets.module';
import { SessionsModule } from './sessions/sessions.module';

@Module({
  imports: [PrismaModule, TicketsModule, SessionsModule],
})
export class AppModule {}
