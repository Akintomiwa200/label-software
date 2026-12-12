export interface UpsertTagDto {
  id: string;
  companyName?: string;
  companyLogo?: string | null;
  deviceName?: string;
  model?: string;
  serialNumber?: string;
  assetId?: string;
  customFields?: Record<string, string>;
  qrValue?: string;
  templateId?: string;
  createdAt?: string;
  updatedAt?: string;
  deleted?: boolean;
}

export interface SyncTagsDto {
  since?: string;
  changes?: UpsertTagDto[];
}
