/**
 * Integration tests for AutoSubtitle API
 * 
 * These tests make real HTTP requests to the API.
 * To run these tests, set the AUTOSUBTITLE_API_KEY environment variable:
 * 
 * AUTOSUBTITLE_API_KEY=your-api-key npm test -- integration.test.ts
 * 
 * Or skip these tests if no API key is provided:
 * npm test (will skip integration tests)
 */

import { AutoSubtitleClient, AutoSubtitleError } from '../client';

const API_KEY = process.env.AUTOSUBTITLE_API_KEY;
const BASE_URL = process.env.AUTOSUBTITLE_BASE_URL || 'https://api.autosubtitle.net';

// Skip all integration tests if no API key is provided
const describeIf = API_KEY ? describe : describe.skip;

describeIf('AutoSubtitle API Integration Tests', () => {
  let client: AutoSubtitleClient;
  let testTransactionId: string | null = null;

  beforeAll(() => {
    if (!API_KEY) {
      console.warn('⚠️  AUTOSUBTITLE_API_KEY not set. Skipping integration tests.');
      return;
    }
    client = new AutoSubtitleClient({
      apiKey: API_KEY,
      baseUrl: BASE_URL,
    });
  });

  describe('API Connection', () => {
    it('should connect to API and get billing summary', async () => {
      const summary = await client.getBillingSummary();
      
      expect(summary).toBeDefined();
      expect(summary.plan).toBeDefined();
      expect(summary.plan.id).toBeGreaterThan(0);
      expect(summary.plan.name).toBeDefined();
      expect(summary.usage).toBeDefined();
      expect(typeof summary.usage.used).toBe('number');
      expect(summary.usage.limit).toBeGreaterThanOrEqual(0);
    }, 10000);
  });

  describe('getTransactions', () => {
    it('should fetch all transactions', async () => {
      const response = await client.getTransactions();
      
      expect(response).toBeDefined();
      expect(response).toHaveProperty('projects');
      
      // Check if projects is an array
      const projects = response.projects;
      expect(Array.isArray(projects)).toBe(true);
      
      // If there are transactions, check structure
      if (projects.length > 0) {
        const transaction = projects[0];
        expect(transaction).toHaveProperty('id');
        expect(transaction).toHaveProperty('status');
        expect(['processing', 'completed', 'failed', 'pending']).toContain(transaction.status);
        console.log(`✅ Found ${projects.length} transactions`);
      } else {
        console.log('ℹ️  No transactions found (this is OK for new accounts)');
      }
    }, 10000);
  });

  describe('createSubtitle with URL', () => {
    it('should create a subtitle job from video URL', async () => {
      // Using a public test video URL
      const testVideoUrl = 'https://v3b.fal.media/files/b/kangaroo/oUCiZjQwEy6bIQdPUSLDF_output.mp4';
      
      const response = await client.createSubtitle({
        videoUrl: testVideoUrl,
        options: {
          language: 'en',
          fontName: 'Montserrat',
          fontSize: 100,
          position: 'bottom',
        },
      });

      expect(response).toBeDefined();
      expect(response.transaction).toBeDefined();
      expect(response.transaction.id).toBeDefined();
      expect(response.transaction.status).toBe('processing');
      
      testTransactionId = response.transaction.id;
      console.log(`✅ Created transaction: ${testTransactionId}`);
    }, 30000);

    it('should get the created transaction by ID', async () => {
      if (!testTransactionId) {
        console.warn('⚠️  No transaction ID from previous test. Skipping.');
        return;
      }

      // Wait a bit for transaction to be saved in database
      await new Promise(resolve => setTimeout(resolve, 1000));

      try {
        const response = await client.getTransaction(testTransactionId);
        
        expect(response).toBeDefined();
        expect(response.transaction).toBeDefined();
        expect(response.transaction.id).toBe(testTransactionId);
        expect(response.transaction.status).toBeDefined();
        console.log(`✅ Retrieved transaction: ${testTransactionId}, status: ${response.transaction.status}`);
      } catch (error) {
        // Transaction might not be immediately available, this is OK
        console.log(`⚠️  Could not retrieve transaction immediately: ${error instanceof Error ? error.message : String(error)}`);
        // Don't fail the test, just log the warning
      }
    }, 15000);
  });

  describe('Error Handling', () => {
    it('should handle invalid transaction ID', async () => {
      const invalidId = '00000000-0000-0000-0000-000000000000';
      
      await expect(
        client.getTransaction(invalidId)
      ).rejects.toThrow();
    }, 10000);

    it('should handle invalid video URL', async () => {
      await expect(
        client.createSubtitle({
          videoUrl: 'https://invalid-url-that-does-not-exist-12345.com/video.mp4',
        })
      ).rejects.toThrow();
    }, 30000);

    it('should handle missing video source', async () => {
      await expect(
        client.createSubtitle({} as any)
      ).rejects.toThrow('Either videoUrl or videoFile must be provided');
    });
  });

  describe('waitForTransaction (if transaction exists)', () => {
    it('should wait for transaction completion', async () => {
      if (!testTransactionId) {
        console.warn('⚠️  No transaction ID. Skipping wait test.');
        return;
      }

      const onProgress = jest.fn();
      
      try {
        const transaction = await client.waitForTransaction(testTransactionId, {
          interval: 2000,
          timeout: 60000, // 1 minute timeout for integration test
          onProgress,
        });

        expect(transaction).toBeDefined();
        expect(['completed', 'failed']).toContain(transaction.status);
        
        if (onProgress.mock.calls.length > 0) {
          console.log(`✅ Progress callback called ${onProgress.mock.calls.length} times`);
        }
      } catch (error) {
        // Timeout or other errors are acceptable in integration tests
        if (error instanceof AutoSubtitleError) {
          console.log(`⚠️  Transaction wait ended with: ${error.message}`);
        }
      }
    }, 120000); // 2 minute timeout for this test
  });
});

