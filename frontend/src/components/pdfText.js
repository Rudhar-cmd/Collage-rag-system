export async function readPdfPages(file, { maxPages, maxCharacters = Infinity, signal }) {
  const [pdfjs, worker, data] = await Promise.all([
    import("pdfjs-dist"),
    import("pdfjs-dist/build/pdf.worker.min.mjs?url"),
    file.arrayBuffer()
  ]);
  signal?.throwIfAborted();
  pdfjs.GlobalWorkerOptions.workerSrc = worker.default;
  const loadingTask = pdfjs.getDocument({ data, isEvalSupported: false });

  try {
    const pdf = await loadingTask.promise;
    if (pdf.numPages > maxPages) {
      throw new Error(`This PDF has ${pdf.numPages} pages. Choose a PDF with ${maxPages} pages or fewer.`);
    }

    const pages = [];
    let characterCount = 0;
    for (let number = 1; number <= pdf.numPages; number += 1) {
      signal?.throwIfAborted();
      const page = await pdf.getPage(number);
      try {
        const { items } = await page.getTextContent();
        const text = items
          .map((item) => "str" in item ? item.str + (item.hasEOL ? "\n" : " ") : "")
          .join("")
          .trim();
        characterCount += text.length;
        if (characterCount > maxCharacters) {
          throw new Error("This PDF contains too much text for one chat. Export the pages you need as a smaller PDF.");
        }
        if (text) pages.push({ number, text });
      } finally {
        page.cleanup();
      }
    }
    return { pages, pageCount: pdf.numPages };
  } finally {
    await loadingTask.destroy();
  }
}
