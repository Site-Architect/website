/**
 * Check if Uploadthing is configured and available
 */
export function isUploadthingConfigured(): boolean {
  return typeof process !== 'undefined' && !!process.env.UPLOADTHING_SECRET;
}

/**
 * Get uploadthing configuration status (client-side safe)
 */
export function getUploadthingStatus(): {
  configured: boolean;
  message: string;
} {
  // Client-side: we can't check env vars directly, so we'll try to use Uploadthing
  // and fallback to Pinata if it fails
  // For server-side, use isUploadthingConfigured()
  
  return {
    configured: false, // Will be determined at runtime
    message: "Uploadthing niet geconfigureerd, gebruik Pinata fallback",
  };
}

