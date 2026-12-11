import { apiClient } from '@/lib/api-client';
import { del, get, getPaginated, patch } from '@/lib/api-client';
import type { ApiSuccessBody } from '@/types/api';
import type { ContactGroup, ContactGroupDetail, ContactGroupPreview } from '../types';

export function listContactGroups(params: { page?: number; limit?: number; search?: string } = {}) {
  return getPaginated<ContactGroup>('/contact-groups', params);
}

export function getContactGroup(groupId: string) {
  return get<ContactGroupDetail>(`/contact-groups/${groupId}`);
}

export async function previewContactGroup(file: File): Promise<ContactGroupPreview> {
  const formData = new FormData();
  formData.append('file', file);
  const response = await apiClient.post<ApiSuccessBody<ContactGroupPreview>>('/contact-groups/preview', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return response.data.data;
}

export async function createContactGroup(name: string, file: File): Promise<{
  group: ContactGroup;
  invalidRows: Array<{ row: number; value: string; reason: string }>;
  headers: string[];
}> {
  const formData = new FormData();
  formData.append('name', name);
  formData.append('file', file);
  const response = await apiClient.post<ApiSuccessBody<{
    group: ContactGroup;
    invalidRows: Array<{ row: number; value: string; reason: string }>;
    headers: string[];
  }>>('/contact-groups', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return response.data.data;
}

export function updateContactGroup(groupId: string, name: string) {
  return patch<ContactGroup, { name: string }>(`/contact-groups/${groupId}`, { name });
}

export function deleteContactGroup(groupId: string) {
  return del(`/contact-groups/${groupId}`);
}

export async function downloadContactGroup(groupId: string, filename: string) {
  const response = await apiClient.get(`/contact-groups/${groupId}/download`, { responseType: 'blob' });
  const url = URL.createObjectURL(response.data);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}
