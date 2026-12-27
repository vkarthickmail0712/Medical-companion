import { useState } from 'react';
import { User } from 'lucide-react';

interface CompanionAvatarProps {
  src: string;
  alt: string;
  sizeClass?: string;
}

export function CompanionAvatar({
  src,
  alt,
  sizeClass = 'w-12 h-12',
}: CompanionAvatarProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={`${sizeClass} rounded-full bg-teal-50 border border-[#DAE6E6] text-[#0F766E] flex items-center justify-center shrink-0`}
        aria-label={alt}
      >
        <User className="w-5 h-5" />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`${sizeClass} rounded-full object-cover object-top border border-[#DAE6E6] shrink-0 bg-teal-50`}
    />
  );
}
