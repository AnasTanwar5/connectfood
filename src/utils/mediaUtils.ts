// Utility functions for media upload
export const uploadMedia = async (file: File): Promise<string> => {
  const formData = new FormData();
  formData.append('media', file);

  // Use environment variable for API URL or fallback to relative path
  const apiUrl = import.meta.env.VITE_API_URL || '/api';

  try {
    const response = await fetch(`${apiUrl}/media/upload`, {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      throw new Error('Upload failed');
    }

    const result = await response.json();
    return result.fileUrl;
  } catch (error) {
    console.error('Upload error:', error);
    throw error;
  }
};

// Generate video thumbnail
export const generateVideoThumbnail = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const video = document.createElement('video');
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');

    video.addEventListener('loadedmetadata', () => {
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      
      // Seek to first second
      video.currentTime = 1;
    });

    video.addEventListener('seeked', () => {
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const thumbnailUrl = canvas.toDataURL('image/jpeg', 0.8);
        resolve(thumbnailUrl);
      } else {
        reject(new Error('Could not get canvas context'));
      }
    });

    video.addEventListener('error', () => {
      reject(new Error('Error loading video'));
    });

    video.src = URL.createObjectURL(file);
    video.load();
  });
};

// Fallback to base64 when upload fails
export const uploadMediaWithFallback = async (file: File): Promise<string> => {
  try {
    // Try database upload first
    return await uploadMedia(file);
  } catch (error) {
    console.warn('Database upload failed, falling back to base64:', error);
    // Fallback to base64
    return new Promise<string>((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.readAsDataURL(file);
    });
  }
};

// Convert file to base64 for preview (temporary)
export const createPreviewUrl = (file: File): string => {
  return URL.createObjectURL(file);
};

// Clean up preview URL
export const revokePreviewUrl = (url: string): void => {
  URL.revokeObjectURL(url);
};
