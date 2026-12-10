import { join } from 'path';

export function uploadRoot(): string {
  return join(process.cwd(), process.env.UPLOAD_DIR || 'uploads');
}

export function uploadUrl(filename: string): string {
  return `/uploads/${filename}`;
}
