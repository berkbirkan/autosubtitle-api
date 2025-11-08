# GitHub Repository Kurulumu

## 1. GitHub'da Repository Oluştur

1. https://github.com/new adresine git
2. Repository adı: `autosubtitle-api`
3. Description: "Official JavaScript/TypeScript client library for AutoSubtitle.net API"
4. Public repository seç
5. "Create repository" butonuna tıkla

## 2. Repository'yi Push Et

```bash
cd autosubtitle-api
git remote add origin https://github.com/autosubtitle/autosubtitle-api.git
git branch -M main
git push -u origin main
```

## 3. GitHub Actions

CI/CD workflow dosyası `.github/workflows/ci.yml` olarak hazır. Repository'ye push edildiğinde otomatik olarak çalışacak.

## 4. Repository Ayarları

- Settings > General > Features bölümünden:
  - Issues: Aktif et
  - Discussions: İsteğe bağlı
  - Wiki: İsteğe bağlı

- Settings > Pages: İsteğe bağlı (dokümantasyon için)

## 5. Badge'ler (README.md'ye eklenebilir)

```markdown
[![npm version](https://badge.fury.io/js/autosubtitle-api.svg)](https://badge.fury.io/js/autosubtitle-api)
[![CI](https://github.com/autosubtitle/autosubtitle-api/workflows/CI/badge.svg)](https://github.com/autosubtitle/autosubtitle-api/actions)
```

