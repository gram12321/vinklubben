import { useEffect, useState } from 'react';
import { defaultMemberPhoto, uploadedMemberPhoto } from '../profiles/memberPhotos';
import type { ProfilePhotoPurpose } from '../profiles/memberPhotos';
import type { Member } from '../shared/types';

export function MemberAvatar({
  member,
  purpose = 'app',
  small = false,
  version,
}: {
  member: Member;
  purpose?: ProfilePhotoPurpose;
  small?: boolean;
  version?: number;
}) {
  const fallback = defaultMemberPhoto(member, purpose);
  const uploaded = uploadedMemberPhoto(member, purpose, version);
  const [src, setSrc] = useState(uploaded ?? fallback);

  useEffect(() => setSrc(uploaded ?? fallback), [uploaded, fallback]);

  return (
    <span aria-hidden="true" className={`avatar avatar-${member.toLowerCase()} ${small ? 'avatar-small' : ''}`}>
      {src ? <img src={src} alt="" onError={() => { if (src !== fallback) setSrc(fallback); }} /> : <span aria-hidden="true">&#9823;</span>}
    </span>
  );
}
