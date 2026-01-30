import { IsString, IsEmail, Length, IsOptional } from 'class-validator';

class StudentDTO {
  @IsString()
  @Length(12, 12)
  aadhaarNumber: string;

  @IsString()
  studentName: string;

  @IsString()
  parentage: string;

  @IsString()
  class: string;

  @IsString()
  @Length(10, 10)
  phone: string;

  @IsEmail()
  email: string;

  @IsString()
  address: string;

  @IsOptional()
  @IsString()
  isoTemplate: string;

  @IsOptional()
  @IsString()
  profileImage?: string;
}