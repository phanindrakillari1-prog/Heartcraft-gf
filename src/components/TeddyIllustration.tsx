import React, { useState } from 'react';
import { Heart } from 'lucide-react';
import { TEDDY_ASSETS } from '../data/defaultLetter';

interface TeddyIllustrationProps {
  variant: keyof typeof TEDDY_ASSETS;
  alt: string;
  cheering?: boolean;
  sizeClass?: string;
}

export const TeddyIllustration: React.FC<TeddyIllustrationProps> = ({
  variant,
  alt,
  cheering = false,
  sizeClass = 'h-48 w-48 sm:h-52 sm:w-52',
}) => {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`${sizeClass} mx-auto flex flex-col items-center justify-center rounded-3xl bg-[#ecdcfb] text-[#5e2a84]`}
      >
        <Heart className="h-12 w-12 fill-[#c084fc] text-[#8b4fc0]" />
        <span className="mt-2 text-xs font-medium">I am sorry</span>
      </div>
    );
  }

  return (
    <div
      className={`${sizeClass} relative mx-auto select-none ${
        cheering ? 'animate-teddy-cheer' : 'animate-teddy-breathe'
      }`}
    >
      <img
        src={TEDDY_ASSETS[variant]}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="teddy-blend h-full w-full rounded-3xl object-contain"
        draggable={false}
      />
    </div>
  );
};
