// services/fileParser.ts

// Extend the Window interface (not needed now but kept for compatibility)
declare global {
    interface Window {}
  }
  
  // CDN sources
  const PDF_JS_URL = "https://aistudiocdn.com/pdfjs-dist@4.4.168/build/pdf.mjs";
  const PDF_WORKER_URL = "https://aistudiocdn.com/pdfjs-dist@4.4.168/build/pdf.worker.mjs";
  const MAMMOTH_JS_URL = "https://esm.sh/mammoth@1.7.2";
  
  // ------------------------------
  // FILE READING HELPERS
  // ------------------------------
  
  const readFileAsArrayBuffer = (file: File): Promise<ArrayBuffer> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (reader.result instanceof ArrayBuffer) resolve(reader.result);
        else reject(new Error("Failed to read file as ArrayBuffer."));
      };
      reader.onerror = () => reject(new Error(`Failed to read file: ${file.name}`));
      reader.readAsArrayBuffer(file);
    });
  };
  
  const readFileAsText = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = () => reject(new Error(`Failed to read file: ${file.name}`));
      reader.readAsText(file);
    });
  };
  
  // ------------------------------
  // PDF PARSER
  // ------------------------------
  
  const parsePdf = async (file: File): Promise<string> => {
    try {
      // Vite-ignore fixes the WARNING
      const pdfjsLib = await import(/* @vite-ignore */ PDF_JS_URL);
      pdfjsLib.GlobalWorkerOptions.workerSrc = PDF_WORKER_URL;
  
      const arrayBuffer = await readFileAsArrayBuffer(file);
      const pdf = await pdfjsLib.getDocument(arrayBuffer).promise;
  
      let fullText = "";
  
      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const textContent = await page.getTextContent();
        const pageText = textContent.items.map((item: any) => item.str).join(" ");
        fullText += pageText + "\n\n";
      }
  
      return fullText;
    } catch (err) {
      console.error("PDF Parsing Error:", err);
      throw new Error(
        "Failed to parse PDF. The file may be unsupported or the parsing library could not load."
      );
    }
  };
  
  // ------------------------------
  // DOCX PARSER
  // ------------------------------
  
  const parseDocx = async (file: File): Promise<string> => {
    try {
      const mammoth = await import(/* @vite-ignore */ MAMMOTH_JS_URL);
      const arrayBuffer = await readFileAsArrayBuffer(file);
  
      const result = await mammoth.default.extractRawText({
        arrayBuffer: arrayBuffer,
      });
  
      return result.value;
    } catch (err) {
      console.error("DOCX Parsing Error:", err);
      throw new Error(
        "Failed to parse DOCX. The file may be unsupported or the parsing library could not load."
      );
    }
  };
  
  // ------------------------------
  // MAIN PARSER FUNCTION
  // ------------------------------
  
  export const parseFile = async (file: File): Promise<string> => {
    const ext = file.name.split(".").pop()?.toLowerCase();
  
    try {
      if (ext === "pdf") return await parsePdf(file);
      if (ext === "docx") return await parseDocx(file);
  
      const textExtensions = ["txt", "md", "js", "ts", "py", "json", "html", "css"];
      if (textExtensions.includes(ext || "")) {
        return await readFileAsText(file);
      }
    } catch (error: any) {
      console.error(`Error parsing ${file.name}:`, error);
      throw new Error(error?.message || "Unknown file parsing error.");
    }
  
    throw new Error(`Unsupported file type: .${ext}`);
  };
  