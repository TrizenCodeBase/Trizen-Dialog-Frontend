export type ContactGroup = {
  id: string;
  name: string;
  originalFilename: string;
  bucket: string;
  objectKey: string;
  contactCount: number;
  invalidCount: number;
  uploader: { id: string; firstName: string; lastName: string; email: string } | null;
  createdAt: string;
  updatedAt: string;
};

export type ContactGroupContact = {
  id: string;
  phone: string;
  name: string | null;
  variables: Record<string, string> | null;
};

export type ContactGroupPreview = {
  validCount: number;
  invalidCount: number;
  contacts: Array<{ phone: string; name: string | null; variables: Record<string, string> }>;
  invalidRows: Array<{ row: number; value: string; reason: string }>;
  headers: string[];
};

export type ContactGroupDetail = ContactGroup & {
  contacts: ContactGroupContact[];
};
