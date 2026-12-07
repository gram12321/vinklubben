import gramIdentification from '../assets/profiles/gram-identification.jpg';
import gramApp from '../assets/profiles/gram-app.jpg';
import kongCIdentification from '../assets/profiles/kong-c-identification.jpg';
import kongCApp from '../assets/profiles/kong-c-app.jpg';
import larsIdentification from '../assets/profiles/lars-identification.jpg';
import larsApp from '../assets/profiles/lars-app.jpg';
import steffensenIdentification from '../assets/profiles/steffensen-identification.jpg';
import steffensenApp from '../assets/profiles/steffensen-app.jpg';
import type { Member } from '../shared/types';

export type ProfilePhotoPurpose = 'identification' | 'app';
export type PhotoVersions = Partial<Record<Member, Partial<Record<ProfilePhotoPurpose, number>>>>;

const defaults: Record<Member, Record<ProfilePhotoPurpose, string>> = {
  Lars: { identification: larsIdentification, app: larsApp },
  "Kong C": { identification: kongCIdentification, app: kongCApp },
  Steffensen: { identification: steffensenIdentification, app: steffensenApp },
  Gram: { identification: gramIdentification, app: gramApp },
};

const storageUrl = import.meta.env.VITE_SUPABASE_URL?.replace(/\/$/, '');
const publishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
const bucket = 'member-profiles';
const storageMemberKey = (member: Member) => member === 'Kong C' ? 'kong-c' : member.toLowerCase();

export function defaultMemberPhoto(member: Member, purpose: ProfilePhotoPurpose): string {
  return defaults[member][purpose];
}

export function uploadedMemberPhoto(member: Member, purpose: ProfilePhotoPurpose, version?: number): string | null {
  if (!storageUrl || !publishableKey) return null;
  const cacheBust = version ? `?v=${version}` : '';
  return `${storageUrl}/storage/v1/object/public/${bucket}/${storageMemberKey(member)}/${purpose}${cacheBust}`;
}

export async function uploadMemberPhoto(member: Member, purpose: ProfilePhotoPurpose, file: File): Promise<number> {
  if (!storageUrl || !publishableKey) throw new Error('Billed-upload er ikke konfigureret endnu.');
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
    throw new Error('Vælg et billede i JPG-, PNG- eller WebP-format.');
  }
  if (file.size > 5 * 1024 * 1024) throw new Error('Billedet må højst fylde 5 MB.');

  const path = `${storageMemberKey(member)}/${purpose}`;
  const response = await fetch(`${storageUrl}/storage/v1/object/${bucket}/${path}?cacheControl=0`, {
    method: 'POST',
    headers: {
      apikey: publishableKey,
      Authorization: `Bearer ${publishableKey}`,
      'Content-Type': file.type,
      'x-upsert': 'true',
    },
    body: file,
  });
  if (!response.ok) throw new Error('Billedet kunne ikke gemmes. Kontrollér Supabase Storage-opsætningen.');
  return Date.now();
}
