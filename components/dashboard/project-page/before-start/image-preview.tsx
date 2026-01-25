"use client";

import { useState } from "react";
import Image from "next/image";
import { IconPhoto } from "@tabler/icons-react";

interface ImagePreviewProps {
  src: string;
  alt: string;
  fileName: string;
}

export function ImagePreview({ src, alt, fileName }: ImagePreviewProps) {
  const [imageError, setImageError] = useState(false);

  if (imageError) {
    return (
      <div className="flex items-center justify-center w-full h-full bg-muted">
        <div className="text-center p-2">
          <IconPhoto className="size-8 mx-auto text-muted-foreground mb-1" />
          <p className="text-xs text-muted-foreground truncate">{fileName}</p>
        </div>
      </div>
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      fill
      className="object-cover"
      sizes="(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
      unoptimized
      onError={() => setImageError(true)}
    />
  );
}

