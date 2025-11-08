/**
 * Type definitions for AutoSubtitle API
 */

export interface AutoSubtitleConfig {
  apiKey: string;
  baseUrl?: string;
}

export interface SubtitleOptions {
  language?: string;
  fontName?: string;
  fontSize?: number;
  fontWeight?: 'normal' | 'bold' | 'light';
  fontColor?: string;
  highlightColor?: string;
  strokeWidth?: number;
  strokeColor?: string;
  backgroundColor?: string;
  backgroundOpacity?: number;
  position?: 'top' | 'center' | 'bottom';
  yOffset?: number;
  wordsPerSubtitle?: number;
  enableAnimation?: boolean;
}

export interface CreateSubtitleRequest {
  videoUrl?: string;
  videoFile?: Buffer | Blob | File;
  options?: SubtitleOptions;
}

export interface Transaction {
  id: string;
  status: 'processing' | 'completed' | 'failed' | 'pending';
  video_url: string | null;
  result_video_url: string | null;
  filigran_video_url: string | null;
  transcription: string | null;
  subtitle_count: number;
  video_time: number;
  payload: Record<string, any>;
  created_at: string;
  updated_at: string;
  error_message: string | null;
  fal_request_id?: string | null;
}

export interface CreateSubtitleResponse {
  message: string;
  transaction: Transaction;
}

export interface GetTransactionsResponse {
  projects: Transaction[];
}

export interface GetTransactionResponse {
  transaction: Transaction;
}

export interface BillingSummary {
  plan: {
    id: number;
    name: string;
    description: string;
    price: number;
    monthly_limit: number | null;
    is_free: boolean;
  };
  usage: {
    used: number;
    limit: number | null;
    resetDate: string;
  };
  stripe: {
    publishableKey: string | null;
  };
}


