<div align="center">

<img src="assets/icons/logo.svg" alt="台灣證件照 DIY 標誌" width="96" height="96">

# 台灣證件照 DIY

在瀏覽器裁切證件照與 4×6 吋沖印排版，照片不離開你的裝置。

[![Live demo](https://img.shields.io/badge/demo-idphoto.stack--base.com-0e7c7a)](https://idphoto.stack-base.com/)
[![Photos stay on device](https://img.shields.io/badge/privacy-on--device-0e7c7a)](#台灣證件照-diy)
[![Works offline](https://img.shields.io/badge/offline-ready-0e7c7a)](#安裝)
[![8 languages](https://img.shields.io/badge/i18n-8_languages-0f2a44)](#其他功能)
[![Last commit](https://img.shields.io/github/last-commit/bruce-yang-422/tw-id-photo-diy?color=0f2a44)](https://github.com/bruce-yang-422/tw-id-photo-diy/commits/main)
[![License: MIT](https://img.shields.io/github/license/bruce-yang-422/tw-id-photo-diy?color=0f2a44)](LICENSE)

**繁體中文** · [English](README.en.md)

[線上試用](https://idphoto.stack-base.com/) · [安裝](#安裝) · [使用方式](#使用方式) · [規格與來源](docs/photo-requirements.md) · [回報問題](https://github.com/bruce-yang-422/tw-id-photo-diy/issues)

</div>

在瀏覽器裡把一張日常照片裁成符合規格的證件照，下載單張 JPG 或可到超商沖印的 4×6 吋排版。照片只在你的裝置上處理，不會上傳到任何伺服器。

辦證件時，照片常因為頭太大或太小、裁切比例不對而被退件。這個工具依各證件規格畫出裁切框與對齊參考線，讓你自己對齊、自己檢查，再輸出 300 DPI 的檔案沖印。它不會幫你修圖：沒有磨皮、換背景或 AI 美化，因為多數官方規格都禁止這些處理。

## 安裝

不需要安裝任何套件，也不需要建置。

1. 下載整個專案的 ZIP 並解壓縮，或複製儲存庫：

   ```sh
   git clone https://github.com/bruce-yang-422/tw-id-photo-diy.git
   ```

2. 保留完整資料夾結構，之後即可離線使用。

**系統需求**：近期版本的 Chrome、Edge、Safari 或 Firefox，手機與電腦皆可。

## 使用方式

線上使用請開啟 <https://idphoto.stack-base.com/>。離線使用時，直接用瀏覽器開啟 [index.html](index.html) 即可。

如果想用本機網址開啟（例如用手機連到電腦測試），可以在專案資料夾執行：

```sh
python -m http.server 8000
```

再用瀏覽器開啟 `http://localhost:8000`。

操作分三步，頁面上方的進度列會顯示目前在哪一步：

1. **選規格**：在「證件規格」點選要辦的證件。
2. **裁切照片**：點「選擇照片」或把 JPG、PNG、WebP 拖進裁切區。拖曳移動照片，用滑桿、滑鼠滾輪或雙指縮放，讓頭頂與下顎落在參考線區間內。
3. **預覽與下載**：選擇「4×6 吋排版」或「單張證件照」，按「下載 JPG」。

![使用畫面：左側裁切區顯示護照規格的裁切框、對齊參考線與尺寸標注，右側是 4×6 吋排版預覽](docs/images/screenshot.jpg)

第一次使用可以先按「試用範例」練習。

### 支援的規格

| 證件 | 尺寸 | 參考線 |
| --- | --- | --- |
| 台灣護照 | 35 × 45 mm | 頭頂至下顎 32–36 mm |
| 國民身分證 | 35 × 45 mm | 頭頂至下顎 32–36 mm |
| 健保卡 | 35 × 45 mm | 中線 |
| 台胞證 | 35 × 45 mm | 中線 |
| 台灣駕照（1 吋） | 28 × 35 mm | 中線 |
| 美國簽證 | 50.8 × 50.8 mm（2×2 吋） | 頭高 50–69%、眼睛高度 56–69% |
| 通用 2 吋半身照 | 42 × 47 mm | 中線 |

各證件的完整規格與官方出處整理在 [docs/photo-requirements.md](docs/photo-requirements.md)。

> [!IMPORTANT]
> 本工具只協助核對構圖與尺寸。照片是否受理，以各受理機關的規定為準。

## 範例輸出

- **4×6 吋排版**：1800 × 1200 px（橫式）或 1200 × 1800 px（直式），300 DPI。可調整相紙方向、留邊與剪裁線。
- **單張證件照**：依所選規格輸出，例如護照為 413 × 531 px。

沖印時請選一般 4×6 吋相片，並開啟「原尺寸」或「保留全部影像」選項（若機台有提供），不要再套用機台的證件照模板。各機台的縮放方式不同，裁切前請用尺核對尺寸。ibon 說明其 4×6 雷射列印不適用於護照申辦，詳見 [ibon 列印服務說明](https://www.ibon.com.tw/printscan_ie.aspx)。

## 其他功能

- **8 種介面語言**：繁體中文、English、Bahasa Indonesia、Tiếng Việt、ภาษาไทย、日本語、한국어、简体中文。按頁首的地球圖示切換。
- **深淺色模式**：預設跟隨系統，也可以按頁首的月亮／太陽圖示手動切換。
- **手機友善**：底部分頁列可在裁切與預覽之間切換，觸控目標至少 44 px。
- **送件前自查**：輸出區附有檢查清單，逐項確認拍攝日期、姿勢、光線與是否修圖。
- **即時提醒**：裁切框有空白區域或原圖解析度不足時，預覽區會提示。
- **翻轉與亮度**：放在「更多調整」並附警語，因為多數官方規格禁止鏡像與後製。
- **說明頁面**：[證件照規格指南](guide.html)、[常見問題](faq.html)、[隱私權政策](privacy.html)與[使用條款](terms.html)，提供繁體中文與英文。

## 專案結構

```text
tw-id-photo-diy/
├── index.html                    # 裁切工具（主頁）
├── guide.html                    # 證件照規格指南
├── faq.html                      # 常見問題
├── privacy.html                  # 隱私權政策
├── terms.html                    # 使用條款
├── CNAME                         # GitHub Pages 自訂網域（idphoto.stack-base.com）
├── LICENSE                       # MIT 授權條款
├── llms.txt                      # 給 AI 助理的網站摘要（llmstxt.org）
├── llms-full.txt                 # 給 AI 助理的完整規格與問答
├── robots.txt                    # 搜尋引擎與 AI 爬蟲規則
├── sitemap.xml                   # 網站地圖（含各語言網址）
├── README.md                     # 說明文件（繁體中文）
├── README.en.md                  # 說明文件（English）
├── assets/
│   ├── css/
│   │   ├── app.css               # 設計變數（含深淺色模式）、版面與元件樣式
│   │   └── pages.css             # 說明頁面的排版（規格指南、FAQ、政策）
│   ├── icons/
│   │   └── logo.svg              # 網站標誌，同時作為瀏覽器分頁圖示
│   ├── images/
│   │   ├── og-image.svg          # 社群分享圖原始檔
│   │   └── og-image.jpg          # 社群分享圖（1200 × 630）
│   └── js/
│       ├── app.js                # 介面互動、步驟進度、手勢與下載
│       ├── i18n.js               # 8 種語言的介面文字
│       ├── photo.js              # 規格資料、裁切運算與 JPG 輸出
│       ├── sample.js             # 內建範例人像（內嵌 JPG）
│       └── site.js               # 所有頁面共用：深淺色切換、說明頁的中英切換
└── docs/
    ├── photo-requirements.md     # 各證件的官方照片規格與來源
    ├── product-requirements.md   # 產品需求與功能規格
    ├── images/
    │   └── screenshot.jpg        # README 的使用畫面
    └── reference/
        └── sample-portrait.png   # 範例人像原檔（AI 生成）
```

## 授權

本專案以 [MIT 授權條款](LICENSE)釋出。你可以自由使用、修改與散布，惟須保留版權與授權聲明。

內建範例人像（[docs/reference/sample-portrait.png](docs/reference/sample-portrait.png)）為 AI 生成的虛構人物，不涉及真人肖像權。

## 參與與聯絡

歡迎透過 [Issues](https://github.com/bruce-yang-422/tw-id-photo-diy/issues) 回報問題或提出建議，也歡迎提交 Pull Request。

**回報問題時**，請附上瀏覽器、介面語言、證件類型與重現步驟，並用內建範例重現。請不要附上個人證件照。

**修改程式後**，請用瀏覽器開啟 [index.html](index.html) 確認以下項目：

- 選擇照片、拖放照片與試用範例
- 裁切、縮放、旋轉與參考線開關
- 切換語言與深淺色模式，畫面沒有破版
- 單張與 4×6 吋兩種 JPG 都能下載
- 手機寬度（約 360 px）的顯示

新增介面文字時，請在 [assets/js/i18n.js](assets/js/i18n.js) 補齊 8 種語言。中英文 README 內容請同步更新。
