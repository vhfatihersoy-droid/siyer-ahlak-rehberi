import { Capacitor, registerPlugin } from '@capacitor/core';

export const isNative = Capacitor.isNativePlatform();
const NativePrint = registerPlugin('SiyerPrint');

export async function saveFile(data, filename, mimeType = 'application/octet-stream') {
  if (isNative) {
    const [{ Filesystem, Directory }, { Share }] = await Promise.all([
      import('@capacitor/filesystem'), import('@capacitor/share')
    ]);
    const blob = data instanceof Blob ? data : new Blob([data], { type: mimeType });
    const base64 = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result).split(',')[1]);
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
    const { uri } = await Filesystem.writeFile({ path: `exports/${filename}`, data: base64, directory: Directory.Cache, recursive: true });
    await Share.share({ title: filename, files: [uri], dialogTitle: 'Kaydet veya paylaş' });
    return;
  }
  const blob = data instanceof Blob ? data : new Blob([data], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function saveCanvas(canvas, filename) {
  const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
  if (!blob) throw new Error('Görsel oluşturulamadı.');
  await saveFile(blob, filename, 'image/png');
}

export async function getCurrentPosition() {
  if (isNative) {
    const { Geolocation } = await import('@capacitor/geolocation');
    return Geolocation.getCurrentPosition({ timeout: 10000, enableHighAccuracy: false });
  }
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) return reject(new Error('Konum servisi bulunamadı.'));
    navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 10000 });
  });
}

// Keep the existing print templates on web and use the system print dialog on phones.
export function openPrintWindow() {
  if (!isNative) return window.open('', '_blank', 'width=850,height=920');
  let html = '';
  return { document: {
    write(value) { html += value; },
    close() {
      NativePrint.print({ html: html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '') })
        .catch(() => alert('Yazdırma açılamadı. Lütfen tekrar deneyin.'));
    }
  } };
}

export function initializePlatform() {
  if (isNative) {
    document.documentElement.classList.add('native-app');
    import('@capacitor/app').then(({ App }) => {
      App.addListener('appStateChange', ({ isActive }) => {
        if (!isActive) window.dispatchEvent(new Event('siyer-background'));
      });
    });
  } else if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
  }
}
