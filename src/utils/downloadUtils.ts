import { saveAs } from 'file-saver';

export function isTauriRuntime(): boolean {
  return typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window;
}

type TauriInvokeFn = <T>(command: string, args?: Record<string, unknown>) => Promise<T>;

function getTauriInvoke(): TauriInvokeFn | null {
  if (!isTauriRuntime()) return null;
  const internals = (window as Window & {
    __TAURI_INTERNALS__?: { invoke?: TauriInvokeFn };
  }).__TAURI_INTERNALS__;
  return internals?.invoke ?? null;
}

export async function saveBlobWithDialog(blob: Blob, fileName: string): Promise<boolean> {
  const invoke = getTauriInvoke();
  if (invoke) {
    try {
      const bytes = Array.from(new Uint8Array(await blob.arrayBuffer()));
      const saved = await invoke<boolean>('save_file_dialog', { fileName, bytes });
      return !!saved;
    } catch {
      // Fallback for environments where invoke is not available.
    }
  }

  saveAs(blob, fileName);
  return true;
}

export async function saveTextWithDialog(text: string, fileName: string, mime: string = 'text/plain;charset=utf-8'): Promise<boolean> {
  const blob = new Blob([text], { type: mime });
  return saveBlobWithDialog(blob, fileName);
}

export async function saveJsonWithDialog(data: unknown, fileName: string): Promise<boolean> {
  const json = JSON.stringify(data, null, 2);
  return saveTextWithDialog(json, fileName, 'application/json;charset=utf-8');
}
