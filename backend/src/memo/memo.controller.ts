import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { MemoService } from './memo.service';
import { CurrentUser } from '../auth/current-user.decorator';
import { CreateMemoDto, UpdateMemoDto } from './memo.dto';

@Controller('memos')
export class MemoController {
  constructor(private readonly memoService: MemoService) {}

  @Post()
  create(@CurrentUser() user: { id: string }, @Body() body: CreateMemoDto) {
    return this.memoService.create({ ...body, userId: user.id });
  }

  @Get()
  findAll(@CurrentUser() user: { id: string }) {
    return this.memoService.findAll(user.id);
  }

  @Get('trash')
  findTrashed(@CurrentUser() user: { id: string }) {
    return this.memoService.findTrashed(user.id);
  }

  // 今の画面は、手元の一覧から探すので使わない。前の画面を開いたままの人のために残してある
  // 2027年の1月の終わりになったら、serviceのsearchとテストごと消す
  @Get('search')
  search(@CurrentUser() user: { id: string }, @Query('q') q?: string) {
    return this.memoService.search(user.id, q ?? '');
  }

  @Patch(':id')
  update(
    @CurrentUser() user: { id: string },
    @Param('id') id: string,
    @Body() body: UpdateMemoDto,
  ) {
    return this.memoService.update(user.id, id, body);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@CurrentUser() user: { id: string }, @Param('id') id: string) {
    return this.memoService.remove(user.id, id);
  }

  @Post(':id/restore')
  restore(@CurrentUser() user: { id: string }, @Param('id') id: string) {
    return this.memoService.restore(user.id, id);
  }

  @Post(':id/pin')
  pin(@CurrentUser() user: { id: string }, @Param('id') id: string) {
    return this.memoService.pin(user.id, id);
  }

  @Delete(':id/pin')
  unpin(@CurrentUser() user: { id: string }, @Param('id') id: string) {
    return this.memoService.unpin(user.id, id);
  }

  @Delete(':id/purge')
  @HttpCode(HttpStatus.NO_CONTENT)
  purge(@CurrentUser() user: { id: string }, @Param('id') id: string) {
    return this.memoService.purge(user.id, id);
  }
}
