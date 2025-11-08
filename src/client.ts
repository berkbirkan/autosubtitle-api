import {
  AutoSubtitleConfig,
  SubtitleOptions,
  CreateSubtitleRequest,
  CreateSubtitleResponse,
  GetTransactionsResponse,
  GetTransactionResponse,
  Transaction,
  BillingSummary,
} from './types';

const DEFAULT_BASE_URL = 'https://api.autosubtitle.net';

export class AutoSubtitleError extends Error {
  status?: number;
  code?: string;

  constructor(message: string, status?: number, code?: string) {
    super(message);
    this.name = 'AutoSubtitleError';
    this.status = status;
    this.code = code;
  }
}

export class AutoSubtitleClient {
  private apiKey: string;
  private baseUrl: string;

  constructor(config: AutoSubtitleConfig) {
    if (!config.apiKey) {
      throw new Error('API key is required');
    }
    this.apiKey = config.apiKey;
    this.baseUrl = config.baseUrl || DEFAULT_BASE_URL;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;
    const headers: Record<string, string> = {
      'X-API-Key': this.apiKey,
      ...(options.headers as Record<string, string> || {}),
    };

    const response = await fetch(url, {
      ...options,
      headers,
    });

    if (!response.ok) {
      const errorData = (await response.json().catch(() => ({}))) as {
        message?: string;
        code?: string;
      };
      throw new AutoSubtitleError(
        errorData.message || `HTTP ${response.status}: ${response.statusText}`,
        response.status,
        errorData.code
      );
    }

    return response.json() as Promise<T>;
  }

  /**
   * Create a subtitle generation job
   * @param request - Subtitle creation request with video URL or file
   * @returns Promise with transaction details
   */
  async createSubtitle(
    request: CreateSubtitleRequest
  ): Promise<CreateSubtitleResponse> {
    const formData = new FormData();

    // Determine upload method
    if (request.videoUrl) {
      formData.append('upload_method', 'url');
      formData.append('video_url', request.videoUrl);
    } else if (request.videoFile) {
      formData.append('upload_method', 'file');
      if (request.videoFile instanceof File) {
        formData.append('video', request.videoFile);
      } else if (request.videoFile instanceof Blob) {
        formData.append('video', request.videoFile, 'video.mp4');
      } else {
        // Buffer (Node.js)
        const buffer = request.videoFile as Buffer;
        const uint8Array = new Uint8Array(buffer);
        const blob = new Blob([uint8Array], { type: 'video/mp4' });
        formData.append('video', blob, 'video.mp4');
      }
    } else {
      throw new Error('Either videoUrl or videoFile must be provided');
    }

    // Add subtitle options
    const options = request.options || {};
    if (options.language) formData.append('language', options.language);
    if (options.fontName) formData.append('font_name', options.fontName);
    if (options.fontSize !== undefined)
      formData.append('font_size', String(options.fontSize));
    if (options.fontWeight) formData.append('font_weight', options.fontWeight);
    if (options.fontColor) formData.append('font_color', options.fontColor);
    if (options.highlightColor)
      formData.append('highlight_color', options.highlightColor);
    if (options.strokeWidth !== undefined)
      formData.append('stroke_width', String(options.strokeWidth));
    if (options.strokeColor)
      formData.append('stroke_color', options.strokeColor);
    if (options.backgroundColor)
      formData.append('background_color', options.backgroundColor);
    if (options.backgroundOpacity !== undefined)
      formData.append('background_opacity', String(options.backgroundOpacity));
    if (options.position) formData.append('position', options.position);
    if (options.yOffset !== undefined)
      formData.append('y_offset', String(options.yOffset));
    if (options.wordsPerSubtitle !== undefined)
      formData.append('words_per_subtitle', String(options.wordsPerSubtitle));
    if (options.enableAnimation !== undefined)
      formData.append('enable_animation', String(options.enableAnimation));

    return this.request<CreateSubtitleResponse>('/api/subtitles', {
      method: 'POST',
      body: formData,
    });
  }

  /**
   * Get all subtitle transactions
   * @returns Promise with list of transactions
   */
  async getTransactions(): Promise<GetTransactionsResponse> {
    return this.request<GetTransactionsResponse>('/api/subtitles', {
      method: 'GET',
    });
  }

  /**
   * Get a specific transaction by ID
   * @param transactionId - Transaction ID
   * @returns Promise with transaction details
   */
  async getTransaction(
    transactionId: string
  ): Promise<GetTransactionResponse> {
    if (!transactionId) {
      throw new Error('Transaction ID is required');
    }
    return this.request<GetTransactionResponse>(
      `/api/subtitles/${transactionId}`,
      {
        method: 'GET',
      }
    );
  }

  /**
   * Get billing summary and usage information
   * @returns Promise with billing summary
   */
  async getBillingSummary(): Promise<BillingSummary> {
    return this.request<BillingSummary>('/api/billing/summary', {
      method: 'GET',
    });
  }

  /**
   * Wait for a transaction to complete
   * @param transactionId - Transaction ID to wait for
   * @param options - Polling options
   * @returns Promise with completed transaction
   */
  async waitForTransaction(
    transactionId: string,
    options: {
      interval?: number;
      timeout?: number;
      onProgress?: (transaction: Transaction) => void;
    } = {}
  ): Promise<Transaction> {
    const interval = options.interval || 2000; // 2 seconds default
    const timeout = options.timeout || 300000; // 5 minutes default
    const startTime = Date.now();

    while (true) {
      const response = await this.getTransaction(transactionId);
      const transaction = response.transaction;

      if (options.onProgress) {
        options.onProgress(transaction);
      }

      if (transaction.status === 'completed') {
        return transaction;
      }

      if (transaction.status === 'failed') {
        throw new AutoSubtitleError(
          transaction.error_message || 'Transaction failed',
          500
        );
      }

      if (Date.now() - startTime > timeout) {
        throw new AutoSubtitleError(
          'Transaction timeout: exceeded maximum wait time',
          408
        );
      }

      await new Promise((resolve) => setTimeout(resolve, interval));
    }
  }
}

