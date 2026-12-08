import { Body, Controller, Get, Post } from "@nestjs/common";
import { UserService } from "./users.service.js";
import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsString } from "class-validator";

export class CreateUserDto {
  @ApiProperty({ example: 'Ram' })
  @IsString()
  @IsNotEmpty()
  readonly name: string;
}

@Controller('users')
export class UserController {
  constructor(private readonly userService: UserService) {
  }

  @Post('create')
  create(@Body() body: CreateUserDto) {
      this.userService.addName(body.name);
      return { message: 'name added' };
  }

  @Get()
  findAll() {
      return this.userService.getAll();
  }
}
