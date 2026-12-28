# 飛牛牧場生態探索

四頁 Bootstrap 網站。首頁、問答、生態圖鑑和迷霧地圖可用手機或桌機開啟。作答、物種收藏及探索進度記在目前瀏覽器。

## 本機試玩

在專案根目錄執行：

```powershell
python -m http.server 8000 --bind 127.0.0.1
```

開啟 [http://localhost:8000/](http://localhost:8000/)。問答頁可以先開啟「試玩題庫」完成任一組題目。圖鑑頁可用 [乳牛測試照片](assets/cattle-test.jpg) 和 [非動植物的建築照片](assets/barn-marker.jpg) 測試辨識。地圖頁切換「展示模式」後，拖動黃色位置標記或點方向按鈕，接近區域即可點亮。實地與展示紀錄分開。

## GitHub Pages 與手機

把四個 HTML 檔、根目錄的 JS、CSS 與 `assets/` 放進 Pages 發布目錄。保留檔案與資料夾相對路徑。Bootstrap 與辨識模型由 CDN 載入，無須安裝套件或建置。用手機 Safari 或 Chrome 開啟 Pages 的 HTTPS 網址。相機和定位分別在點選功能時請求權限。既有 Pages 網址是 [beetroot245.github.io/lens-studio-final-project](https://beetroot245.github.io/lens-studio-final-project/)。

## 用 Lens Studio 啟用掃描

目前網站和 Lens 腳本都採 `marker_found` 事件，Camera Kit 專案設定留在 [camera-config.js](camera-config.js)。場景的兩個標記與 Remote Service Module 需要在 Lens Studio 綁定後發布。

1. 以組員的 Snap 開發者組織在 [My Lenses API 頁面](https://my-lenses.snapchat.com/apis) 建立一個目標為 `CAMERA_KIT` 的 API Spec。新增 endpoint ID `marker_found`，包含字串參數 `building_id`。記下 API Spec ID。
2. 在 Lens Studio 開啟 [Red Roof Challenge.esproj](<lens-studio/Red Roof Challenge/Red Roof Challenge.esproj>)。保留既有紅屋頂 Image Marker，新增一個 Marker Tracking 物件，使用專案 Assets 內的 `wood-marker.jpg` 當 Image Marker。[尖頂木屋](assets/wood-marker.jpg) 和 [紅屋頂標記](assets/barn-marker.jpg) 也可從網站素材開啟或列印。
3. 從 Lens Studio Asset Library 匯入 API Spec 的 Remote Service Module。把 [WebMarkerBridge.js](<lens-studio/Red Roof Challenge/Assets/WebMarkerBridge.js>) 掛到場景物件，指定尖頂木屋 tracker 到 `woodTracker`，紅屋頂 tracker 到 `barnTracker`，並指定 `remoteServiceModule`。在準備發布的版本停用舊的 `BarnQuiz` ScriptComponent，網頁會顯示題目。
4. 在 Lens Studio 預覽確認兩個 tracker 各自能追蹤圖卡。發布 Lens，加入指定 Camera Kit Lens Group，並在 Snap 開發者入口配置可使用該群組的 Web App、Web Staging API Token 與 Trusted Origin `https://beetroot245.github.io`。用 HTTPS 驗收，Staging 版可能顯示浮水印。
5. 在 `camera-config.js` 設定 Lens ID、Lens Group ID 和 API Spec ID。本機測試時，把 Web Staging API Token 填入 `camera-token.local.js` 的 `export default "";`，並在 Snap 的 Staging Trusted Origins 加入實際使用的本機來源，例如 `http://localhost:8000`。本機 Token 檔已由 Git 忽略，網頁只在本機來源載入它。公開 GitHub Pages 使用獲准的 Web Production API Token，並在 Production 加入 GitHub Pages 的來源。再用手機分別掃兩張照片和兩棟實體。實體請從接近照片的角度開始測試。

參考 [Snap Camera Kit Web Remote API](https://docs.lensstudio.com/develop/camera-kit/web/remote-api)、[Lens Studio Marker Tracking](https://docs.lensstudio.com/develop/capabilities/ar/world/marker-tracking) 與 [Snap App 審查及 Trusted Origins](https://docs.lensstudio.com/publish/app-review-and-release/release-app)。

## 內容與驗收

- `content.js` 保存兩組題目及 12 張物種卡。其中家鴨照片是家養型參考，林緣植物與蝴蝶仍需現勘確認。卡片標註原照片及授權。家山羊採用 Asivechowdhury 的黑山羊同物種參考照，其他卡片使用 iNaturalist 照片。乳牛測試照為 Scott Bauer / USDA 公有領域照片。[黑山羊原圖](https://commons.wikimedia.org/wiki/File:Black_Goat.jpg) · [乳牛原圖](https://commons.wikimedia.org/wiki/File:Holstein_dairy_cows.jpg)
- 第一版使用 [MobileCLIP S0](https://huggingface.co/Xenova/mobileclip_s0) 在瀏覽器比對圖鑑參考照及物種名稱。照片高度相似且能拉開差距時可收藏，其他情形須由照片相似度和物種名稱辨識共同確認。家牛另有 COCO-SSD 高分辨識作補充。模型會在首次使用下載，照片留在本機。12 類的實地成效需用獨立照片驗收。
- 地圖依 [官方園區導覽](https://www.flyingcow.com.tw/information/index.php?index_id=6) 整理六區。實地位置先以公開園區座標對齊示意圖，六區座標與園內實際距離須現勘校正。原型須收到兩筆連續合格定位才記錄解鎖。
