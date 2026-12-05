import JSZip from "jszip";

/**
 * ZIP das fotos em STORE (sem DEFLATE). JPEG, PNG e WEBP já são compactados;
 * recomprimir só aumenta CPU e memória no navegador. A leitura é sequencial
 * para não disparar dezenas de FileReaders ao mesmo tempo.
 * A instância do JSZip fica só neste escopo: ao retornar o blob, as cópias
 * intermediárias podem ser coletadas antes do upload.
 */
export async function createStoredImageZip(
  files: { name: string; data: Blob }[],
  onProgress?: (percent: number) => void,
): Promise<Blob> {
  const zip = new JSZip();

  let previousRead: Promise<unknown> = Promise.resolve();
  for (const file of files) {
    const data = previousRead.then(() => file.data.arrayBuffer());
    previousRead = data;
    zip.file(file.name, data, { compression: "STORE" });
  }

  return zip.generateAsync(
    { type: "blob", compression: "STORE" },
    (metadata) => {
      onProgress?.(metadata.percent);
    },
  );
}
