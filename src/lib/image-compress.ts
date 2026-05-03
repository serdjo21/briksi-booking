/**
 * Kompresuje sliku u browseru prije upload-a.
 * Cilj — max ~300 KB, max 1200x1200 dimenzije, JPEG kvalitet 85%.
 */
export async function compressImage(file: File): Promise<{ 
  base64: string; 
  contentType: string; 
  sizeKB: number;
}> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = (e) => {
      const img = new Image();
      
      img.onload = () => {
        // Resize ako je preveliko
        let { width, height } = img;
        const MAX_DIM = 1200;
        
        if (width > MAX_DIM || height > MAX_DIM) {
          if (width > height) {
            height = Math.round((height / width) * MAX_DIM);
            width = MAX_DIM;
          } else {
            width = Math.round((width / height) * MAX_DIM);
            height = MAX_DIM;
          }
        }
        
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Canvas not supported"));
          return;
        }
        
        ctx.drawImage(img, 0, 0, width, height);
        
        // Generiši JPEG sa 85% kvaliteta
        const dataUrl = canvas.toDataURL("image/jpeg", 0.85);
        const base64 = dataUrl.split(",")[1];
        const sizeKB = Math.round((base64.length * 0.75) / 1024);
        
        resolve({
          base64,
          contentType: "image/jpeg",
          sizeKB,
        });
      };
      
      img.onerror = () => reject(new Error("Image load failed"));
      img.src = e.target?.result as string;
    };
    
    reader.onerror = () => reject(new Error("File read failed"));
    reader.readAsDataURL(file);
  });
}

/**
 * Validacija fajla prije kompresije.
 */
export function validateImageFile(file: File): string | null {
  if (!file.type.startsWith("image/")) {
    return "Fajl mora biti slika";
  }
  
  // Max 10 MB original (kompresuju se na ~300 KB)
  if (file.size > 10 * 1024 * 1024) {
    return "Slika ne sme biti veća od 10 MB";
  }
  
  return null;
}