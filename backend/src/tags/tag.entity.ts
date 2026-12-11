export interface DeviceTag {
  id: string;
  companyName: string;
  companyLogo?: string | null;
  deviceName: string;
  model: string;
  serialNumber: string;
  assetId: string;
  customFields: Record<string, string>;
  qrValue: string;
  templateId: string;
  createdAt: string;
  updatedAt: string;
  // sync metadata
  deleted?: boolean;
}
