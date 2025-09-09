import { IsNotEmpty, IsString, MaxLength, IsOptional, IsBoolean } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateCategoryRequest {
  @ApiProperty({ 
    example: 'Electronics', 
    type: String, 
    name: 'name',
    description: 'Name of the category'
  })
  @IsNotEmpty()
  @IsString()
  @MaxLength(50)
  name: string;

  @ApiProperty({ 
    example: 'Electronic devices and accessories', 
    type: String, 
    name: 'description',
    description: 'Description of the category',
    required: false
  })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  description?: string;

  @ApiProperty({ 
    example: true, 
    type: Boolean, 
    name: 'isActive',
    description: 'Whether the category is active',
    required: false,
    default: true
  })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean = true;
}