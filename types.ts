
export enum AppStep {
  TEMPLATE_SELECTION = 1,
  RECIPIENT_INPUT = 2,
  GENERATION = 3,
}

export type TextAlign = 'left' | 'center' | 'right';

export interface FieldPosition {
  x: number;
  y: number;
  fontSize: number;
  fontColor: string; // Hex
  textAlign: TextAlign;
}

export interface TemplateConfig {
  imageUrl: string;
  nameField: FieldPosition;
  width: number; // Original image width
  height: number; // Original image height
}

export interface Recipient {
  id: string;
  name: string;
}

export interface GeneratedFile {
  recipientId: string;
  fileName: string;
  url: string;
  status: 'pending' | 'generating' | 'completed' | 'error';
}

// A4 Portrait Dimensions in Points (72 DPI)
export const A4_WIDTH_PT = 595.28;
export const A4_HEIGHT_PT = 841.89;
