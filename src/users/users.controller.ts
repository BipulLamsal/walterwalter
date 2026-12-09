import { BadRequestException, Body, Controller, Get, Param, Post, Req, Res, UploadedFile, UseInterceptors } from "@nestjs/common";
import type { Request, Response } from "express";
import { FileInterceptor } from "@nestjs/platform-express";
import { UserService } from "./users.service.js";
import { ApiBody, ApiConsumes, ApiProperty } from "@nestjs/swagger";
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

  // Upload: curl -F avatar=@photo.jpg localhost:3000/users/Ram/avatar
  @Post(':name/avatar')
  @ApiConsumes('multipart/form-data') // tells Swagger this route takes a file...
  @ApiBody({ schema: { type: 'object', properties: { avatar: { type: 'string', format: 'binary' } } } }) // ...in the "avatar" field (shows a file picker)
  @UseInterceptors(FileInterceptor('avatar', { limits: { fileSize: 5 * 1024 * 1024 } })) // read the "avatar" file, max 5 MB
  async uploadAvatar(@Param('name') name: string, @UploadedFile() file?: { buffer: Buffer }) {
      if (!file) {
          throw new BadRequestException('Send the image in the "avatar" field');
      }
      await this.userService.saveAvatar(name, file.buffer);
      return { message: 'avatar uploaded' };
  }

  // View: open localhost:3000/users/Ram/avatar in a browser, or <img src="/users/Ram/avatar">
  @Get(':name/avatar')
  getAvatar(@Param('name') name: string, @Req() req: Request, @Res({ passthrough: true }) res: Response) {
      return this.userService.serveAvatar(name, req, res);
  }
}
