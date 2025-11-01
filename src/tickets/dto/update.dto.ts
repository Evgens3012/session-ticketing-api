import { IsOptional, IsString, Length } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateBookingDto {
  @ApiPropertyOptional({ example: 'newUser123', description: 'Новый user_id' })
  @IsOptional()
  @IsString()
  @Length(1, 255)
  user_id?: string;
}
