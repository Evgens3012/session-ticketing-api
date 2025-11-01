import { Body, Controller, Delete, HttpCode, Param, ParseIntPipe, Patch, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { TicketsService } from './tickets.service';
import { BookTicketDto } from './dto/reserve.dto';
import { UpdateBookingDto } from './dto/update.dto';

@ApiTags('tickets')
@Controller('tickets')
export class TicketsController {
  constructor(private readonly tickets: TicketsService) {}

  @Post('book')
  @HttpCode(201)
  async book(@Body() dto: BookTicketDto) {
    return this.tickets.reserve(dto.session_id, dto.user_code);
  }

  @Patch(':id')
  async update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateBookingDto) {
    return this.tickets.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(204)
  async cancel(@Param('id', ParseIntPipe) id: number) {
    await this.tickets.cancel(id);
  }
}
