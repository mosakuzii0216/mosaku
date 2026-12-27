import { Body, Controller, Get, Post } from '@nestjs/common';
import { CurrentUser } from '../auth/current-user.decorator';
import { CreateTagDto } from './tag.dto';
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
}
