# Testing Guide

Bu paket iki tür test içerir:

## 1. Unit Tests (Mock Tests)

**Dosya:** `src/__tests__/client.test.ts`

Bu testler gerçek API'ye istek atmaz. `fetch` fonksiyonu mock'lanmıştır ve sadece kod mantığını test eder.

**Çalıştırma:**
```bash
npm test
# veya sadece unit testler için:
npm run test:unit
```

**Avantajları:**
- Hızlı çalışır
- API key gerektirmez
- Internet bağlantısı gerektirmez
- Her zaman çalışır

## 2. Integration Tests (Gerçek API Testleri)

**Dosya:** `src/__tests__/integration.test.ts`

Bu testler gerçek API'ye HTTP istekleri atar ve API'nin gerçekten çalışıp çalışmadığını test eder.

### Gereksinimler

1. **API Key:** AutoSubtitle.net dashboard'dan API key alın
2. **Environment Variable:** API key'i environment variable olarak ayarlayın

### Çalıştırma

```bash
# API key ile integration testleri çalıştır
AUTOSUBTITLE_API_KEY=your-api-key-here npm run test:integration

# Veya custom base URL ile
AUTOSUBTITLE_API_KEY=your-api-key-here AUTOSUBTITLE_BASE_URL=https://api.autosubtitle.net npm run test:integration
```

### Notlar

- Integration testleri API key olmadan otomatik olarak atlanır
- Bu testler gerçek API'ye istek atar, bu yüzden:
  - Internet bağlantısı gerektirir
  - API quota'nızı kullanır
  - Daha yavaş çalışır
  - Bazen timeout olabilir (network sorunları nedeniyle)

### Test Coverage

Integration testleri şunları test eder:
- ✅ API bağlantısı (billing summary)
- ✅ Transaction listesi getirme
- ✅ Video URL ile subtitle oluşturma
- ✅ Transaction ID ile getirme
- ✅ Hata durumları (invalid ID, invalid URL)
- ✅ Transaction tamamlanana kadar bekleme

## Test Sonuçları

### Unit Tests
```
✅ 26 test - Tümü geçti
Coverage: %96.59 statements, %91.11 branches
```

### Integration Tests
API key ile çalıştırıldığında gerçek API'yi test eder.

## Önerilen Workflow

1. **Development sırasında:** Sadece unit testleri çalıştır (`npm test`)
2. **Release öncesi:** Integration testleri de çalıştır (`npm run test:integration`)
3. **CI/CD:** Her ikisini de çalıştır (integration testler için API key secret olarak ekle)

## Troubleshooting

### Integration testleri çalışmıyor

1. API key'in doğru olduğundan emin olun
2. Internet bağlantınızı kontrol edin
3. API quota'nızın dolmadığından emin olun
4. Base URL'in doğru olduğundan emin olun

### Test timeout oluyor

- Integration testleri gerçek API'ye bağlandığı için network gecikmeleri olabilir
- Timeout süreleri test dosyasında ayarlanabilir
- Video işleme uzun sürebilir, bu normaldir

