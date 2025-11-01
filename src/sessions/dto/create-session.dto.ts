import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsPositive, IsString, MinLength } from 'class-validator';

export class CreateSessionDto {
  @ApiProperty({ example: 'Movie Night', description: 'Название сеанса' })
  @IsString()
  @MinLength(2)
  title: string;

  @ApiProperty({ example: 30, description: 'Вместимость (кол-во мест) > 0' })
  @IsInt()
  @IsPositive()
  capacity: number;
}
