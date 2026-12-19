import { StoredFrameOrderBundle } from './frameUploadStore';

export const CRAFTIQUE_DRIVE_FOLDER_ID = '1rVBqrxh0YkO7I_n9mtn5tHIcQLd_soGm';

export interface DriveUploadProgress {
  phase: 'creating_folder' | 'uploading_files' | 'saving_meta' | 'done' | 'error';
  currentFile: number;
  totalFiles: number;
  currentFileName: string;
  percent: number;
  message: string;
  folderUrl?: string;
}

function fileToBase64(file: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const base64 = result.includes(',') ? result.split(',')[1] : result;
      resolve(base64);
    };
    reader.onerror = () => reject(new Error('Failed to read file for Google Drive upload'));
    reader.readAsDataURL(file);
  });
}

function dataUrlToBase64(dataUrl: string): { base64: string; mimeType: string } {
  const match = dataUrl.match(/^data:([^;]+);base64,(.+)$/);
  if (!match) return { base64: dataUrl, mimeType: 'image/png' };
  return { mimeType: match[1], base64: match[2] };
}

function safeExt(fileName: string, mimeType: string): string {
  const dot = fileName.lastIndexOf('.');
  if (dot !== -1 && fileName.length - dot <= 6) return fileName.slice(dot).toLowerCase();
  if (mimeType.includes('png')) return '.png';
  if (mimeType.includes('webp')) return '.webp';
  return '.jpg';
}

async function postToAppsScript(scriptUrl: string, payload: Record<string, unknown>, timeoutMs = 45000): Promise<any> {
  // Using text/plain avoids CORS preflight failures on Google Apps Script Web Apps
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(scriptUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload),
      signal: controller.signal
    });
    const text = await res.text();
    try {
      return JSON.parse(text);
    } catch {
      return { status: res.ok ? 'ok' : 'error', raw: text.slice(0, 300) };
    }
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Uploads all Photo Frame assets (Layout.json, Preview.png, and every full-res Original Photo)
 * directly from the browser to the user's Google Apps Script Web App one file at a time,
 * completely bypassing Vercel's 4.5 MB request body limit.
 */
export async function uploadFrameBundlesToGoogleDrive(options: {
  scriptUrl: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  grandTotal: number;
  bundles: StoredFrameOrderBundle[];
  onProgress?: (progress: DriveUploadProgress) => void;
}): Promise<{ success: boolean; folderId?: string; folderUrl?: string; uploadedCount: number; error?: string }> {
  const { scriptUrl, orderNumber, customerName, customerPhone, customerEmail, grandTotal, bundles, onProgress } = options;
  if (!scriptUrl || bundles.length === 0) {
    return { success: false, uploadedCount: 0, error: 'Missing Apps Script URL or bundles' };
  }

  // Count total files to upload (per bundle: Layout.json + Preview.png + N originals)
  const totalFiles = bundles.reduce((sum, b) => sum + 2 + b.originals.length, 0);
  let completedFiles = 0;

  try {
    onProgress?.({
      phase: 'creating_folder',
      currentFile: 0,
      totalFiles,
      currentFileName: '',
      percent: 5,
      message: `Google Drive માં ${orderNumber} માટે ફોલ્ડર બની રહ્યું છે...`
    });

    const folderRes = await postToAppsScript(scriptUrl, {
      action: 'createOrderFolder',
      master_folder_id: CRAFTIQUE_DRIVE_FOLDER_ID,
      order_number: orderNumber,
      customer_name: customerName,
      customer_phone: customerPhone,
      customer_email: customerEmail,
      grand_total: grandTotal,
      items_count: bundles.length
    });

    const folderId: string | undefined = folderRes?.folderId;
    const folderUrl: string | undefined = folderRes?.folderUrl;

    for (let bIdx = 0; bIdx < bundles.length; bIdx++) {
      const bundle = bundles[bIdx];
      const itemFolderTag = `Item_${String(bIdx + 1).padStart(2, '0')}_${bundle.layoutSku}`;

      // 1. Upload Original full-res photos
      for (let i = 0; i < bundle.originals.length; i++) {
        const orig = bundle.originals[i];
        const ext = safeExt(orig.fileName, orig.mimeType);
        const destName = `${orig.slotId}${ext}`;
        onProgress?.({
          phase: 'uploading_files',
          currentFile: completedFiles + 1,
          totalFiles,
          currentFileName: orig.fileName,
          percent: Math.round(10 + ((completedFiles + 0.3) / totalFiles) * 80),
          message: `Uploading original photo (${completedFiles + 1}/${totalFiles}): ${orig.slotLabel}`
        });

        const base64 = await fileToBase64(orig.file);
        await postToAppsScript(scriptUrl, {
          action: 'uploadOrderFile',
          master_folder_id: CRAFTIQUE_DRIVE_FOLDER_ID,
          folder_id: folderId,
          order_number: orderNumber,
          customer_name: customerName,
          subfolder: `${itemFolderTag}/Original Photos`,
          filename: destName,
          mimeType: orig.mimeType || 'image/jpeg',
          base64
        });
        completedFiles++;
      }

      // 2. Upload Clean Preview PNG
      if (bundle.previewDataUrl) {
        onProgress?.({
          phase: 'uploading_files',
          currentFile: completedFiles + 1,
          totalFiles,
          currentFileName: 'Preview.png',
          percent: Math.round(10 + ((completedFiles + 0.5) / totalFiles) * 80),
          message: `Uploading live preview (${completedFiles + 1}/${totalFiles})...`
        });
        const { base64, mimeType } = dataUrlToBase64(bundle.previewDataUrl);
        await postToAppsScript(scriptUrl, {
          action: 'uploadOrderFile',
          master_folder_id: CRAFTIQUE_DRIVE_FOLDER_ID,
          folder_id: folderId,
          order_number: orderNumber,
          customer_name: customerName,
          subfolder: itemFolderTag,
          filename: 'Preview.png',
          mimeType,
          base64
        });
        completedFiles++;
      }

      // 3. Upload Layout.json (complete instructions for 300 DPI layered PSD builder)
      onProgress?.({
        phase: 'uploading_files',
        currentFile: completedFiles + 1,
        totalFiles,
        currentFileName: 'Layout.json',
        percent: Math.round(10 + ((completedFiles + 0.8) / totalFiles) * 80),
        message: `Uploading PSD layout data (${completedFiles + 1}/${totalFiles})...`
      });

      const enrichedJson = {
        ...bundle.layoutJson,
        orderNumber,
        customerName,
        customerPhone,
        uploadedAt: new Date().toISOString(),
        originals: bundle.originals.map(o => ({
          slotId: o.slotId,
          slotLabel: o.slotLabel,
          savedFilename: `${o.slotId}${safeExt(o.fileName, o.mimeType)}`,
          originalFilename: o.fileName,
          mimeType: o.mimeType,
          size: o.size
        }))
      };
      const jsonBlob = new Blob([JSON.stringify(enrichedJson, null, 2)], { type: 'application/json' });
      const jsonBase64 = await fileToBase64(jsonBlob);
      await postToAppsScript(scriptUrl, {
        action: 'uploadOrderFile',
        master_folder_id: CRAFTIQUE_DRIVE_FOLDER_ID,
        folder_id: folderId,
        order_number: orderNumber,
        customer_name: customerName,
        subfolder: itemFolderTag,
        filename: 'Layout.json',
        mimeType: 'application/json',
        base64: jsonBase64
      });
      completedFiles++;
    }

    // 4. Patch order record on backend with Drive folder metadata
    onProgress?.({
      phase: 'saving_meta',
      currentFile: totalFiles,
      totalFiles,
      currentFileName: '',
      percent: 96,
      message: 'Saving Google Drive link to order...'
    });
    await fetch(`/api/orders/${encodeURIComponent(orderNumber)}/drive-meta`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        google_drive_folder_id: folderId,
        google_drive_url: folderUrl,
        google_drive_status: `Uploaded ${completedFiles} Frame Files to Google Drive`
      })
    }).catch(() => null);

    onProgress?.({
      phase: 'done',
      currentFile: totalFiles,
      totalFiles,
      currentFileName: '',
      percent: 100,
      message: 'બધા Original Photos, Preview.png અને Layout.json Google Drive માં સેવ થઈ ગયા છે!',
      folderUrl
    });

    return { success: true, folderId, folderUrl, uploadedCount: completedFiles };
  } catch (err: any) {
    console.warn('[DriveUpload] Direct Drive upload failed:', err);
    onProgress?.({
      phase: 'error',
      currentFile: completedFiles,
      totalFiles,
      currentFileName: '',
      percent: 100,
      message: err?.message || 'Google Drive upload encountered an issue; order is still placed.'
    });
    return { success: false, uploadedCount: completedFiles, error: err?.message };
  }
}
