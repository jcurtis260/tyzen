/** Captured on site during the field-work wizard */
export interface JobFieldData {
  accessConfirmed?: boolean;
  siteNotes?: string;
  prePhotoNotes?: string;
  postPhotoNotes?: string;
  issues?: string;
  workCompleted?: string;
  recommendations?: string;
  schematicNotes?: string;
  micronReadings?: { location: string; value: string; status: string }[];
  tankEntries?: { name: string; condition: string }[];
  greaseDepths?: { trap: string; depthMm: string }[];
  damperInspections?: { tag: string; pass: boolean; notes?: string }[];
  engineerSignatoryName?: string;
  clientSignatoryName?: string;
  completedAt?: string;
}

export const EMPTY_FIELD_DATA: JobFieldData = {};
