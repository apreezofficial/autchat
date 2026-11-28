// Guest previews are available only in the development server.
export const localPreview =
  process.env.NODE_ENV === 'development' && process.env.NEXT_PUBLIC_GUEST_PREVIEW === 'true';

export function isPreviewWorkspacePath(path: string) {
  return path === '/onboarding' || path === '/dashboard' || path.startsWith('/dashboard/');
}
