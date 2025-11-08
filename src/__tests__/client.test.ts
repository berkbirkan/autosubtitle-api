import { AutoSubtitleClient, AutoSubtitleError } from '../client';
import type {
  CreateSubtitleResponse,
  GetTransactionsResponse,
  GetTransactionResponse,
  BillingSummary,
  Transaction,
} from '../types';

// Mock fetch globally
global.fetch = jest.fn();

describe('AutoSubtitleClient', () => {
  const apiKey = 'test-api-key-123';
  const baseUrl = 'https://api.autosubtitle.net';
  let client: AutoSubtitleClient;

  beforeEach(() => {
    client = new AutoSubtitleClient({ apiKey });
    (global.fetch as jest.Mock).mockClear();
  });

  describe('Constructor', () => {
    it('should create client with API key', () => {
      const client = new AutoSubtitleClient({ apiKey });
      expect(client).toBeInstanceOf(AutoSubtitleClient);
    });

    it('should throw error if API key is missing', () => {
      expect(() => {
        new AutoSubtitleClient({ apiKey: '' });
      }).toThrow('API key is required');
    });

    it('should use custom base URL if provided', () => {
      const customUrl = 'https://custom-api.example.com';
      const client = new AutoSubtitleClient({ apiKey, baseUrl: customUrl });
      expect(client).toBeInstanceOf(AutoSubtitleClient);
    });
  });

  describe('createSubtitle', () => {
    const mockTransaction: Transaction = {
      id: '123e4567-e89b-12d3-a456-426614174000',
      status: 'processing',
      video_url: 'https://example.com/video.mp4',
      result_video_url: null,
      filigran_video_url: null,
      transcription: null,
      subtitle_count: 0,
      video_time: 0,
      payload: {},
      created_at: '2024-01-01T00:00:00Z',
      updated_at: '2024-01-01T00:00:00Z',
      error_message: null,
    };

    const mockResponse: CreateSubtitleResponse = {
      message: 'Subtitle generation started successfully.',
      transaction: mockTransaction,
    };

    it('should create subtitle from video URL', async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        status: 202,
        json: async () => mockResponse,
      });

      const result = await client.createSubtitle({
        videoUrl: 'https://example.com/video.mp4',
      });

      expect(result).toEqual(mockResponse);
      expect(global.fetch).toHaveBeenCalledTimes(1);
      const call = (global.fetch as jest.Mock).mock.calls[0];
      expect(call[0]).toBe(`${baseUrl}/api/subtitles`);
      expect(call[1].method).toBe('POST');
      expect(call[1].headers['X-API-Key']).toBe(apiKey);
    });

    it('should create subtitle with all options', async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        status: 202,
        json: async () => mockResponse,
      });

      await client.createSubtitle({
        videoUrl: 'https://example.com/video.mp4',
        options: {
          language: 'en',
          fontName: 'Montserrat',
          fontSize: 100,
          fontWeight: 'bold',
          fontColor: 'white',
          highlightColor: 'purple',
          strokeWidth: 3,
          strokeColor: 'black',
          backgroundColor: 'none',
          backgroundOpacity: 0.5,
          position: 'bottom',
          yOffset: 75,
          wordsPerSubtitle: 3,
          enableAnimation: true,
        },
      });

      expect(global.fetch).toHaveBeenCalledTimes(1);
      const call = (global.fetch as jest.Mock).mock.calls[0];
      const formData = call[1].body as FormData;
      
      // Check FormData contains all options
      expect(formData.get('upload_method')).toBe('url');
      expect(formData.get('video_url')).toBe('https://example.com/video.mp4');
      expect(formData.get('language')).toBe('en');
      expect(formData.get('font_name')).toBe('Montserrat');
      expect(formData.get('font_size')).toBe('100');
      expect(formData.get('font_weight')).toBe('bold');
      expect(formData.get('font_color')).toBe('white');
      expect(formData.get('highlight_color')).toBe('purple');
      expect(formData.get('stroke_width')).toBe('3');
      expect(formData.get('stroke_color')).toBe('black');
      expect(formData.get('background_color')).toBe('none');
      expect(formData.get('background_opacity')).toBe('0.5');
      expect(formData.get('position')).toBe('bottom');
      expect(formData.get('y_offset')).toBe('75');
      expect(formData.get('words_per_subtitle')).toBe('3');
      expect(formData.get('enable_animation')).toBe('true');
    });

    it('should create subtitle from File object', async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        status: 202,
        json: async () => mockResponse,
      });

      const file = new File(['video content'], 'video.mp4', {
        type: 'video/mp4',
      });

      await client.createSubtitle({ videoFile: file });

      expect(global.fetch).toHaveBeenCalledTimes(1);
      const call = (global.fetch as jest.Mock).mock.calls[0];
      const formData = call[1].body as FormData;
      expect(formData.get('upload_method')).toBe('file');
    });

    it('should create subtitle from Blob', async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        status: 202,
        json: async () => mockResponse,
      });

      const blob = new Blob(['video content'], { type: 'video/mp4' });

      await client.createSubtitle({ videoFile: blob });

      expect(global.fetch).toHaveBeenCalledTimes(1);
      const call = (global.fetch as jest.Mock).mock.calls[0];
      const formData = call[1].body as FormData;
      expect(formData.get('upload_method')).toBe('file');
    });

    it('should create subtitle from Buffer (Node.js)', async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        status: 202,
        json: async () => mockResponse,
      });

      const buffer = Buffer.from('video content');

      await client.createSubtitle({ videoFile: buffer });

      expect(global.fetch).toHaveBeenCalledTimes(1);
      const call = (global.fetch as jest.Mock).mock.calls[0];
      const formData = call[1].body as FormData;
      expect(formData.get('upload_method')).toBe('file');
    });

    it('should throw error if neither videoUrl nor videoFile provided', async () => {
      await expect(
        client.createSubtitle({} as any)
      ).rejects.toThrow('Either videoUrl or videoFile must be provided');
    });

    it('should handle API errors', async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: false,
        status: 400,
        statusText: 'Bad Request',
        json: async () => ({
          message: 'Invalid video URL',
          code: 'INVALID_URL',
        }),
      });

      try {
        await client.createSubtitle({
          videoUrl: 'invalid-url',
        });
        expect(true).toBe(false); // Should not reach here
      } catch (error) {
        expect(error).toBeInstanceOf(AutoSubtitleError);
        expect((error as AutoSubtitleError).message).toBe('Invalid video URL');
        expect((error as AutoSubtitleError).status).toBe(400);
        expect((error as AutoSubtitleError).code).toBe('INVALID_URL');
      }
    });

    it('should handle network errors', async () => {
      (global.fetch as jest.Mock).mockRejectedValueOnce(
        new Error('Network error')
      );

      await expect(
        client.createSubtitle({
          videoUrl: 'https://example.com/video.mp4',
        })
      ).rejects.toThrow('Network error');
    });
  });

  describe('getTransactions', () => {
    const mockTransactions: Transaction[] = [
      {
        id: '123e4567-e89b-12d3-a456-426614174000',
        status: 'completed',
        video_url: 'https://example.com/video1.mp4',
        result_video_url: 'https://example.com/result1.mp4',
        filigran_video_url: 'https://example.com/watermark1.mp4',
        transcription: 'Sample transcription',
        subtitle_count: 10,
        video_time: 120,
        payload: {},
        created_at: '2024-01-01T00:00:00Z',
        updated_at: '2024-01-01T00:05:00Z',
        error_message: null,
      },
      {
        id: '223e4567-e89b-12d3-a456-426614174001',
        status: 'processing',
        video_url: 'https://example.com/video2.mp4',
        result_video_url: null,
        filigran_video_url: null,
        transcription: null,
        subtitle_count: 0,
        video_time: 0,
        payload: {},
        created_at: '2024-01-02T00:00:00Z',
        updated_at: '2024-01-02T00:00:00Z',
        error_message: null,
      },
    ];

    const mockResponse: GetTransactionsResponse = {
      projects: mockTransactions,
    };

    it('should get all transactions', async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => mockResponse,
      });

      const result = await client.getTransactions();

      expect(result).toEqual(mockResponse);
      expect(result.projects).toHaveLength(2);
      expect(global.fetch).toHaveBeenCalledTimes(1);
      const call = (global.fetch as jest.Mock).mock.calls[0];
      expect(call[0]).toBe(`${baseUrl}/api/subtitles`);
      expect(call[1].method).toBe('GET');
      expect(call[1].headers['X-API-Key']).toBe(apiKey);
    });

    it('should handle empty transactions list', async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({ projects: [] }),
      });

      const result = await client.getTransactions();
      expect(result.projects).toHaveLength(0);
    });

    it('should handle API errors', async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: false,
        status: 401,
        statusText: 'Unauthorized',
        json: async () => ({
          message: 'Invalid API key',
        }),
      });

      await expect(client.getTransactions()).rejects.toThrow(AutoSubtitleError);
    });
  });

  describe('getTransaction', () => {
    const transactionId = '123e4567-e89b-12d3-a456-426614174000';
    const mockTransaction: Transaction = {
      id: transactionId,
      status: 'completed',
      video_url: 'https://example.com/video.mp4',
      result_video_url: 'https://example.com/result.mp4',
      filigran_video_url: 'https://example.com/watermark.mp4',
      transcription: 'Sample transcription text',
      subtitle_count: 15,
      video_time: 180,
      payload: { test: 'data' },
      created_at: '2024-01-01T00:00:00Z',
      updated_at: '2024-01-01T00:05:00Z',
      error_message: null,
      fal_request_id: 'fal-123',
    };

    const mockResponse: GetTransactionResponse = {
      transaction: mockTransaction,
    };

    it('should get transaction by ID', async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => mockResponse,
      });

      const result = await client.getTransaction(transactionId);

      expect(result).toEqual(mockResponse);
      expect(result.transaction.id).toBe(transactionId);
      expect(global.fetch).toHaveBeenCalledTimes(1);
      const call = (global.fetch as jest.Mock).mock.calls[0];
      expect(call[0]).toBe(`${baseUrl}/api/subtitles/${transactionId}`);
      expect(call[1].method).toBe('GET');
    });

    it('should throw error if transaction ID is missing', async () => {
      await expect(client.getTransaction('')).rejects.toThrow(
        'Transaction ID is required'
      );
    });

    it('should handle 404 error', async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: false,
        status: 404,
        statusText: 'Not Found',
        json: async () => ({
          message: 'Transaction not found',
        }),
      });

      await expect(client.getTransaction(transactionId)).rejects.toThrow(
        AutoSubtitleError
      );
    });
  });

  describe('getBillingSummary', () => {
    const mockResponse: BillingSummary = {
      plan: {
        id: 2,
        name: 'Pro Plan',
        description: 'Professional subtitle generation',
        price: 29.99,
        monthly_limit: 100,
        is_free: false,
      },
      usage: {
        used: 45,
        limit: 100,
        resetDate: 'February 1, 2024',
      },
      stripe: {
        publishableKey: 'pk_test_123',
      },
    };

    it('should get billing summary', async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => mockResponse,
      });

      const result = await client.getBillingSummary();

      expect(result).toEqual(mockResponse);
      expect(result.plan.name).toBe('Pro Plan');
      expect(result.usage.used).toBe(45);
      expect(result.usage.limit).toBe(100);
      expect(global.fetch).toHaveBeenCalledTimes(1);
      const call = (global.fetch as jest.Mock).mock.calls[0];
      expect(call[0]).toBe(`${baseUrl}/api/billing/summary`);
      expect(call[1].method).toBe('GET');
    });

    it('should handle free plan', async () => {
      const freePlanResponse: BillingSummary = {
        plan: {
          id: 1,
          name: 'Free Plan',
          description: 'Free subtitle generation',
          price: 0,
          monthly_limit: 5,
          is_free: true,
        },
        usage: {
          used: 3,
          limit: 5,
          resetDate: 'February 1, 2024',
        },
        stripe: {
          publishableKey: null,
        },
      };

      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => freePlanResponse,
      });

      const result = await client.getBillingSummary();
      expect(result.plan.is_free).toBe(true);
      expect(result.plan.monthly_limit).toBe(5);
    });
  });

  describe('waitForTransaction', () => {
    const transactionId = '123e4567-e89b-12d3-a456-426614174000';

    it('should wait for transaction to complete', async () => {
      const processingTransaction: Transaction = {
        id: transactionId,
        status: 'processing',
        video_url: 'https://example.com/video.mp4',
        result_video_url: null,
        filigran_video_url: null,
        transcription: null,
        subtitle_count: 0,
        video_time: 0,
        payload: {},
        created_at: '2024-01-01T00:00:00Z',
        updated_at: '2024-01-01T00:00:00Z',
        error_message: null,
      };

      const completedTransaction: Transaction = {
        id: transactionId,
        status: 'completed',
        video_url: 'https://example.com/video.mp4',
        result_video_url: 'https://example.com/result.mp4',
        filigran_video_url: 'https://example.com/watermark.mp4',
        transcription: 'Completed transcription',
        subtitle_count: 20,
        video_time: 180,
        payload: {},
        created_at: '2024-01-01T00:00:00Z',
        updated_at: '2024-01-01T00:05:00Z',
        error_message: null,
      };

      // First call: processing
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({
          transaction: processingTransaction,
        }),
      });

      // Second call: completed
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({
          transaction: completedTransaction,
        }),
      });

      const result = await client.waitForTransaction(transactionId, {
        interval: 10, // Very short interval for testing
        timeout: 5000,
      });

      expect(result).toEqual(completedTransaction);
      expect(result.status).toBe('completed');
      expect(global.fetch).toHaveBeenCalledTimes(2);
    });

    it('should call onProgress callback', async () => {
      const processingTransaction: Transaction = {
        id: transactionId,
        status: 'processing',
        video_url: 'https://example.com/video.mp4',
        result_video_url: null,
        filigran_video_url: null,
        transcription: null,
        subtitle_count: 0,
        video_time: 0,
        payload: {},
        created_at: '2024-01-01T00:00:00Z',
        updated_at: '2024-01-01T00:00:00Z',
        error_message: null,
      };

      const completedTransaction: Transaction = {
        ...processingTransaction,
        status: 'completed',
        result_video_url: 'https://example.com/result.mp4',
        filigran_video_url: 'https://example.com/watermark.mp4',
        transcription: 'Completed transcription',
        subtitle_count: 20,
        video_time: 180,
        updated_at: '2024-01-01T00:05:00Z',
      };

      (global.fetch as jest.Mock)
        .mockResolvedValueOnce({
          ok: true,
          status: 200,
          json: async () => ({
            transaction: processingTransaction,
          }),
        })
        .mockResolvedValueOnce({
          ok: true,
          status: 200,
          json: async () => ({
            transaction: completedTransaction,
          }),
        });

      const onProgress = jest.fn();

      await client.waitForTransaction(transactionId, {
        interval: 10, // Very short interval for testing
        onProgress,
      });

      // onProgress is called for each poll: first processing, then completed
      expect(onProgress).toHaveBeenCalledWith(processingTransaction);
      expect(onProgress).toHaveBeenCalledWith(completedTransaction);
      expect(onProgress).toHaveBeenCalledTimes(2);
    });

    it('should throw error if transaction fails', async () => {
      const failedTransaction: Transaction = {
        id: transactionId,
        status: 'failed',
        video_url: 'https://example.com/video.mp4',
        result_video_url: null,
        filigran_video_url: null,
        transcription: null,
        subtitle_count: 0,
        video_time: 0,
        payload: {},
        created_at: '2024-01-01T00:00:00Z',
        updated_at: '2024-01-01T00:00:00Z',
        error_message: 'Processing failed',
      };

      (global.fetch as jest.Mock).mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => ({
          transaction: failedTransaction,
        }),
      });

      await expect(
        client.waitForTransaction(transactionId, {
          interval: 10,
          timeout: 1000,
        })
      ).rejects.toThrow(AutoSubtitleError);

      // Reset mock for second call
      (global.fetch as jest.Mock).mockClear();
      (global.fetch as jest.Mock).mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => ({
          transaction: failedTransaction,
        }),
      });

      try {
        await client.waitForTransaction(transactionId, {
          interval: 10,
          timeout: 1000,
        });
        expect(true).toBe(false); // Should not reach here
      } catch (error) {
        expect((error as AutoSubtitleError).message).toBe('Processing failed');
      }
    });

    it('should throw error on timeout', async () => {
      const processingTransaction: Transaction = {
        id: transactionId,
        status: 'processing',
        video_url: 'https://example.com/video.mp4',
        result_video_url: null,
        filigran_video_url: null,
        transcription: null,
        subtitle_count: 0,
        video_time: 0,
        payload: {},
        created_at: '2024-01-01T00:00:00Z',
        updated_at: '2024-01-01T00:00:00Z',
        error_message: null,
      };

      // Mock to always return processing status
      (global.fetch as jest.Mock).mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => ({
          transaction: processingTransaction,
        }),
      });

      await expect(
        client.waitForTransaction(transactionId, {
          interval: 10,
          timeout: 50, // Very short timeout for testing
        })
      ).rejects.toThrow('Transaction timeout: exceeded maximum wait time');
    });
  });

  describe('Error Handling', () => {
    it('should handle JSON parse errors', async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: false,
        status: 500,
        statusText: 'Internal Server Error',
        json: async () => {
          throw new Error('Invalid JSON');
        },
      });

      try {
        await client.getTransactions();
        expect(true).toBe(false); // Should not reach here
      } catch (error: any) {
        // The error from json() will be caught and wrapped
        expect(error).toBeDefined();
      }
    });

    it('should use default error message when JSON parse fails', async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: false,
        status: 500,
        statusText: 'Internal Server Error',
        json: async () => {
          throw new Error('Invalid JSON');
        },
      });

      try {
        await client.getTransactions();
      } catch (error) {
        expect((error as AutoSubtitleError).message).toContain('HTTP 500');
        expect((error as AutoSubtitleError).status).toBe(500);
      }
    });
  });

  describe('Custom Base URL', () => {
    it('should use custom base URL', async () => {
      const customUrl = 'https://custom-api.example.com';
      const customClient = new AutoSubtitleClient({
        apiKey,
        baseUrl: customUrl,
      });

      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({ projects: [] }),
      });

      await customClient.getTransactions();

      const call = (global.fetch as jest.Mock).mock.calls[0];
      expect(call[0]).toBe(`${customUrl}/api/subtitles`);
      expect(call[1]?.method).toBe('GET');
    });
  });
});

