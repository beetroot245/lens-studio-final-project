# 飛牛牧場生態探索

第一階段可測試一題紅屋頂標記問答和一張乳牛圖鑑。網站在瀏覽器內讀取照片，使用 COCO-SSD 的 `cow` 類別辨識家牛。正式分類若要分辨乳牛和其他用途的牛，需要進一步調整模型。

## 本機試玩

在這個資料夾執行：

```powershell
python -m http.server 8000 --bind 127.0.0.1
```

1. 用 Chrome 或 Edge 開啟 [http://localhost:8000](http://localhost:8000)。手機請使用這份靜態網站的 HTTPS 測試網址。手機的 `localhost` 代表手機本身，直接用電腦的 HTTP 區網 IP 通常無法開啟相機。
2. 另一個螢幕開啟 [紅屋頂標記](assets/barn-marker.jpg) 或印成橫式圖卡。點網站的「開啟相機」，將整張標記拍入畫面。辨識成功後回答是非題。
3. 用「選取照片」上傳 [乳牛測試照](assets/cattle-test.jpg)，或用手機的「拍照」。若辨識到家牛，圖鑑應從灰色變彩色，進度顯示 `1 / 1`。重新整理後進度會保留。同一張標記照也可以作為辨識的反例，應提示未辨識到牛隻。
4. 首次開啟圖像追蹤與辨識需要網路。清除網站資料可重測從 `0 / 1` 開始的流程。

## GitHub Pages 試玩

將 `index.html`、`styles.css`、`app.js`、`scanner.js`、`camera-config.js` 和 `assets/` 放在 GitHub Pages 的發布目錄根目錄，就能用 Pages 產生的 HTTPS 網址在手機開相機。預設的 MindAR 模式可以直接掃圖，免登入。

## 接上 Lens Studio

空白 Camera Kit 設定會使用 MindAR 網頁測試模式。三項 Camera Kit 設定填妥後，「開啟相機」會改載入同一頁面的 Lens，問答由 Lens 顯示和處理。

1. 用 Lens Studio 開啟 [Red Roof Challenge.esproj](<lens-studio/Red Roof Challenge/Red Roof Challenge.esproj>)。場景已匯入建築照片作為 Image Marker，並加上問答腳本。
2. 如需重測，在 Preview 的媒體選單選「Import From Files」，載入 [紅屋頂標記](assets/barn-marker.jpg)。看到題目後，點畫面左半邊選「是」，右半邊選「否」。點 Preview 的重設圖示可以重玩。
3. 若之後需要在網頁使用原生 Lens，可以依 Snap 的 Camera Kit Web 文件取得 Web Staging API Token、Lens ID 和 Lens Group ID，填入 [camera-config.js](camera-config.js)，並將 GitHub Pages 的 HTTPS 來源加入 Snap 的 Trusted Origins。

參考 [Lens Studio Marker Tracking](https://docs.lensstudio.com/develop/capabilities/ar/world/marker-tracking)、[Camera Kit Web Setup](https://docs.lensstudio.com/develop/camera-kit/web/web-configuration)。

## 圖像與資料

- 建築圖像標記裁自小組提供的建築照片。
- 乳牛測試照為 Scott Bauer / USDA 公有領域照片。[Wikimedia Commons 原圖](https://commons.wikimedia.org/wiki/File:Holstein_dairy_cows.jpg)
- 物種資料參考 [iNaturalist 家牛條目](https://www.inaturalist.org/taxa/74113)。
