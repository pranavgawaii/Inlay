import {readFile} from 'node:fs/promises';

export interface ComponentEntry {
  id: string;
  name: string;
  type: string;
  detail: string;
  palette: string;
  intent?: string;
  alias?: string;
  mobilePreview?: boolean;
  previewHint?: string;
  inspiration?: {url: string; label: string};
}

export const catalog: readonly ComponentEntry[] = JSON.parse(
  await readFile(new URL('../catalog.json', import.meta.url), 'utf8')
);
