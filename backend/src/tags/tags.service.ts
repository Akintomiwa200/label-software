import { Injectable } from '@nestjs/common';
import { randomUUID } from 'crypto';
import type { DeviceTag } from './tag.entity.js';
import type { UpsertTagDto } from './tag.dto.js';

// In-memory store for the MVP scaffold. Replace with a real DB (Postgres/SQLite/Prisma) for production.
@Injectable()
export class TagsService {
  private tags = new Map<string, DeviceTag>();

  list(): DeviceTag[] {
    return Array.from(this.tags.values())
      .filter((t) => !t.deleted)
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }

  get(id: string): DeviceTag | undefined {
    const t = this.tags.get(id);
    return t && !t.deleted ? t : undefined;
  }

  upsert(dto: UpsertTagDto): DeviceTag {
    const now = new Date().toISOString();
    const existing = this.tags.get(dto.id);
    const record: DeviceTag = {
      id: dto.id || randomUUID(),
      companyName: dto.companyName ?? existing?.companyName ?? '',
      companyLogo: dto.companyLogo ?? existing?.companyLogo ?? null,
      deviceName: dto.deviceName ?? existing?.deviceName ?? '',
      model: dto.model ?? existing?.model ?? '',
      serialNumber: dto.serialNumber ?? existing?.serialNumber ?? '',
      assetId: dto.assetId ?? existing?.assetId ?? '',
      customFields: dto.customFields ?? existing?.customFields ?? {},
      qrValue: dto.qrValue ?? existing?.qrValue ?? '',
      templateId: dto.templateId ?? existing?.templateId ?? 'default-medium',
      createdAt: existing?.createdAt ?? dto.createdAt ?? now,
      updatedAt: dto.updatedAt ?? now,
      deleted: dto.deleted ?? false,
    };
    this.tags.set(record.id, record);
    return record;
  }

  remove(id: string): { ok: boolean } {
    const existing = this.tags.get(id);
    if (existing) {
      this.tags.set(id, {
        ...existing,
        deleted: true,
        updatedAt: new Date().toISOString(),
      });
    }
    return { ok: true };
  }

  // Local-first sync:
  // - client sends since (ISO timestamp) and its local changes
  // - server applies changes (last-write-wins by updatedAt) and returns changes since since
  sync(since: string | undefined, changes: UpsertTagDto[] | undefined) {
    const applied: DeviceTag[] = [];
    for (const change of changes || []) {
      if (!change?.id) continue;
      const existing = this.tags.get(change.id);
      if (
        !existing ||
        (change.updatedAt && change.updatedAt >= existing.updatedAt)
      ) {
        applied.push(this.upsert(change));
      }
    }

    const sinceTs = since || '1970-01-01T00:00:00.000Z';
    const serverChanges = Array.from(this.tags.values()).filter(
      (t) => t.updatedAt > sinceTs,
    );
    return {
      serverTime: new Date().toISOString(),
      applied: applied.length,
      changes: serverChanges,
    };
  }
}
