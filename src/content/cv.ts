// src/content/cv.ts
export type CvContent = {
  /** Public URL of the uploaded PDF (or any link). Empty = "coming soon" page. */
  url: string;
  fileName: string;
  updatedLabel: string;
};

export const CV: CvContent = {
  url: '',
  fileName: '',
  updatedLabel: '',
};
