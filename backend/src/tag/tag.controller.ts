import {
  Body,
  Controller,
  Get,
  Patch,
  Put,
  Post,
  Param,
  Delete,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { CurrentUser } from '../auth/current-user.decorator';
import { CreateTagDto, UpdateTagDto } from './tag.dto';
import { TagService } from './tag.service';

@Controller('tags')
export class TagController {
  constructor(private readonly tagService: TagService) {}

  @Get()
  findAll(@CurrentUser() user: { id: string }) {
    return this.tagService.findAll(user.id);
  }

  @Post()
  create(@CurrentUser() user: { id: string }, @Body() body: CreateTagDto) {
    return this.tagService.create(user.id, body);
  }

  @Patch(':id')
  update(
    @CurrentUser() user: { id: string },
    @Param('id') id: string,
    @Body() body: UpdateTagDto,
  ) {
    return this.tagService.update(user.id, id, body);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@CurrentUser() user: { id: string }, @Param('id') id: string) {
    return this.tagService.remove(user.id, id);
  }

  // 日記にタグを付ける
  @Put(':id/memos/:memoId')
  @HttpCode(HttpStatus.NO_CONTENT)
  attach(
    @CurrentUser() user: { id: string },
    @Param('id') id: string,
    @Param('memoId') memoId: string,
  ) {
    return this.tagService.attach(user.id, id, memoId);
  }

  // 日記からタグを外す
  @Delete(':id/memos/:memoId')
  @HttpCode(HttpStatus.NO_CONTENT)
  detach(
    @CurrentUser() user: { id: string },
    @Param('id') id: string,
    @Param('memoId') memoId: string,
  ) {
    return this.tagService.detach(user.id, id, memoId);
  }
}
