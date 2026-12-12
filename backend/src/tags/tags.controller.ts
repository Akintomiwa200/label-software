import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
} from '@nestjs/common';
import { TagsService } from './tags.service.js';
import type { UpsertTagDto } from './tag.dto.js';

@Controller()
export class TagsController {
  constructor(private readonly tags: TagsService) {}

  @Get('health')
  health() {
    return {
      ok: true,
      service: 'tagprint-backend',
      time: new Date().toISOString(),
    };
  }

  @Get('tags')
  list() {
    return this.tags.list();
  }

  @Get('tags/:id')
  get(@Param('id') id: string) {
    return this.tags.get(id) ?? null;
  }

  @Post('tags')
  create(@Body() body: UpsertTagDto) {
    return this.tags.upsert(body);
  }

  @Put('tags/:id')
  update(@Param('id') id: string, @Body() body: UpsertTagDto) {
    return this.tags.upsert({ ...body, id });
  }

  @Delete('tags/:id')
  remove(@Param('id') id: string) {
    return this.tags.remove(id);
  }

  // Local-first sync endpoint
  @Post('sync/tags')
  sync(@Body() body: { since?: string; changes?: UpsertTagDto[] }) {
    return this.tags.sync(body?.since, body?.changes);
  }
}
