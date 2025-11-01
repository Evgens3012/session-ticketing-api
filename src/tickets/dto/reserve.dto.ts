import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsPositive, IsString, MinLength } from 'class-validator';

export class BookTicketDto {
  @ApiProperty({ example: 1 })
  @IsInt()
  @IsPositive()
  session_id: number;

  @ApiProperty({ example: 'user123' })
  @IsString()
  @MinLength(1)
  user_code: string;
}
