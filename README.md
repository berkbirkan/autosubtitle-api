# AutoSubtitle API Client

Official JavaScript/TypeScript client library for [AutoSubtitle.net](https://autosubtitle.net) API.

## Installation

```bash
npm install autosubtitle-api
```

## Quick Start

```typescript
import { AutoSubtitleClient } from 'autosubtitle-api';

const client = new AutoSubtitleClient({
  apiKey: 'your-api-key-here',
});

// Create subtitle from video URL
const response = await client.createSubtitle({
  videoUrl: 'https://example.com/video.mp4',
  options: {
    language: 'en',
    fontName: 'Montserrat',
    fontSize: 100,
    position: 'bottom',
  },
});

console.log('Transaction ID:', response.transaction.id);

// Wait for completion
const completed = await client.waitForTransaction(response.transaction.id);
console.log('Video URL:', completed.result_video_url);
```

## API Reference

### Constructor

```typescript
const client = new AutoSubtitleClient({
  apiKey: string,        // Required: Your API key
  baseUrl?: string,      // Optional: Custom API base URL (default: https://api.autosubtitle.net)
});
```

### Methods

#### `createSubtitle(request)`

Create a new subtitle generation job.

**Parameters:**
- `request.videoUrl` (string, optional): URL of the video to process
- `request.videoFile` (Buffer | Blob | File, optional): Video file to upload
- `request.options` (SubtitleOptions, optional): Subtitle customization options

**Returns:** `Promise<CreateSubtitleResponse>`

**Example:**
```typescript
// From URL
const response = await client.createSubtitle({
  videoUrl: 'https://example.com/video.mp4',
  options: {
    language: 'en',
    fontName: 'Montserrat',
    fontSize: 100,
    fontWeight: 'bold',
    fontColor: 'white',
    highlightColor: 'purple',
    position: 'bottom',
  },
});

// From file (Node.js)
import fs from 'fs';
const videoBuffer = fs.readFileSync('video.mp4');
const response = await client.createSubtitle({
  videoFile: videoBuffer,
  options: {
    language: 'tr',
  },
});
```

#### `getTransactions()`

Get all subtitle transactions for your account.

**Returns:** `Promise<GetTransactionsResponse>`

**Example:**
```typescript
const response = await client.getTransactions();
console.log('Total projects:', response.projects.length);
```

#### `getTransaction(transactionId)`

Get a specific transaction by ID.

**Parameters:**
- `transactionId` (string): Transaction ID

**Returns:** `Promise<GetTransactionResponse>`

**Example:**
```typescript
const response = await client.getTransaction('123e4567-e89b-12d3-a456-426614174000');
console.log('Status:', response.transaction.status);
```

#### `getBillingSummary()`

Get billing summary and usage information.

**Returns:** `Promise<BillingSummary>`

**Example:**
```typescript
const summary = await client.getBillingSummary();
console.log('Plan:', summary.plan.name);
console.log('Usage:', summary.usage.used, '/', summary.usage.limit);
```

#### `waitForTransaction(transactionId, options)`

Wait for a transaction to complete with polling.

**Parameters:**
- `transactionId` (string): Transaction ID to wait for
- `options.interval` (number, optional): Polling interval in milliseconds (default: 2000)
- `options.timeout` (number, optional): Maximum wait time in milliseconds (default: 300000)
- `options.onProgress` (function, optional): Callback called on each poll with transaction status

**Returns:** `Promise<Transaction>`

**Example:**
```typescript
const transaction = await client.waitForTransaction(
  transactionId,
  {
    interval: 3000, // Poll every 3 seconds
    timeout: 600000, // 10 minutes timeout
    onProgress: (tx) => {
      console.log('Status:', tx.status);
    },
  }
);
```

## Subtitle Options

All subtitle customization options:

```typescript
interface SubtitleOptions {
  language?: string;              // Language code (e.g., 'en', 'tr', 'es')
  fontName?: string;             // Font name (e.g., 'Montserrat', 'Arial')
  fontSize?: number;              // Font size (20-200, default: 100)
  fontWeight?: 'normal' | 'bold' | 'light';
  fontColor?: string;            // Font color (hex or color name)
  highlightColor?: string;        // Highlight color (hex or color name)
  strokeWidth?: number;          // Stroke width (default: 3)
  strokeColor?: string;          // Stroke color (hex or color name)
  backgroundColor?: string;       // Background color or 'none'
  backgroundOpacity?: number;     // Background opacity (0-1)
  position?: 'top' | 'center' | 'bottom';
  yOffset?: number;              // Vertical offset in pixels
  wordsPerSubtitle?: number;     // Words per subtitle (default: 3)
  enableAnimation?: boolean;      // Enable animation (default: true)
}
```

## Error Handling

The client throws `AutoSubtitleError` for API errors:

```typescript
import { AutoSubtitleClient, AutoSubtitleError } from 'autosubtitle-api';

try {
  await client.createSubtitle({ videoUrl: '...' });
} catch (error) {
  if (error instanceof AutoSubtitleError) {
    console.error('API Error:', error.message);
    console.error('Status:', error.status);
    console.error('Code:', error.code);
  } else {
    console.error('Unexpected error:', error);
  }
}
```

## Examples

### Complete Workflow

```typescript
import { AutoSubtitleClient } from 'autosubtitle-api';

const client = new AutoSubtitleClient({
  apiKey: process.env.AUTOSUBTITLE_API_KEY!,
});

async function generateSubtitles(videoUrl: string) {
  try {
    // Create subtitle job
    const { transaction } = await client.createSubtitle({
      videoUrl,
      options: {
        language: 'en',
        fontName: 'Montserrat',
        fontSize: 100,
        position: 'bottom',
      },
    });

    console.log('Job created:', transaction.id);

    // Wait for completion
    const completed = await client.waitForTransaction(transaction.id, {
      onProgress: (tx) => {
        console.log(`Status: ${tx.status}`);
      },
    });

    console.log('Completed!');
    console.log('Video URL:', completed.result_video_url);
    console.log('Transcription:', completed.transcription);
    console.log('Subtitle count:', completed.subtitle_count);

    return completed;
  } catch (error) {
    console.error('Error:', error);
    throw error;
  }
}
```

### Check Usage

```typescript
const summary = await client.getBillingSummary();
console.log(`Used ${summary.usage.used} of ${summary.usage.limit} this month`);
console.log(`Plan: ${summary.plan.name}`);
```

## License

MIT

## Support

- Documentation: https://autosubtitle.net/docs
- Email: info@berkbirkan.com
- Website: https://autosubtitle.net

