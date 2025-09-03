# 台灣鐵路車站地圖 🚂

這是一個互動式的台灣鐵路車站地圖，使用 TRA_stations.json 資料來展示所有台鐵車站的位置和資訊。

## 功能特色

### 🗺️ 互動式地圖
- 使用 Leaflet.js 地圖庫
- 所有台鐵車站位置標記
- 根據車站等級使用不同顏色和大小
- 點擊標記可查看詳細資訊
- **新增：點擊「查看時刻表」按鈕可查看各站時刻表**

### 🔍 搜尋與篩選
- 即時搜尋車站名稱（中文/英文）
- 按車站等級篩選（特等站、一等站、二等站、三等站、簡易站、招呼站）
- 側邊欄車站列表，點擊可定位到地圖

### 📊 統計資訊
- 顯示總車站數量
- 顯示目前篩選後的車站數量

### 🚂 時刻表功能
- 點擊車站標記後可查看詳細時刻表
- 支援北上/南下方向切換
- 顯示車次、車種、目的地、發車時間
- 不同車種用不同顏色標示
- 響應式設計，支援手機瀏覽

### 🎨 現代化設計
- 響應式設計，支援手機和桌面
- 美觀的漸層背景
- 毛玻璃效果
- 流暢的動畫效果

## 車站等級說明

| 等級 | 顏色 | 說明 |
|------|------|------|
| 0 | 🔴 紅色 | 特等站 |
| 1 | 🟢 綠色 | 一等站 |
| 2 | 🔵 藍色 | 二等站 |
| 3 | 🟢 淺綠 | 三等站 |
| 4 | 🟡 黃色 | 簡易站 |
| 5 | 🟣 紫色 | 招呼站 |

## 檔案結構

```
TRA/
├── index.html                    # 主要網頁檔案
├── styles.css                    # 樣式表檔案
├── TRA_stations.json            # 台鐵車站資料
├── TRA_station-train-schedule.json # 台鐵車站時刻表資料
└── README.md                    # 說明文件
```

## 使用方法

1. 確保 `TRA_stations.json` 和 `index.html` 在同一個資料夾中
2. 用瀏覽器開啟 `index.html`
3. 開始探索台灣鐵路車站！

### 操作說明

- **地圖操作**：拖曳移動、滾輪縮放
- **搜尋車站**：在搜尋框輸入車站名稱
- **篩選等級**：點擊等級按鈕篩選車站
- **查看詳情**：點擊地圖上的標記或側邊欄的車站項目
- **定位車站**：點擊側邊欄車站項目可定位到地圖

## 技術細節

- **地圖庫**：Leaflet.js
- **資料來源**：TRA_stations.json（台鐵官方資料）
- **時刻表資料**：TRA_station-train-schedule.json（台鐵官方時刻表）
- **樣式**：獨立的 CSS 檔案（styles.css）
- **響應式設計**：支援各種螢幕尺寸
- **現代化 CSS**：使用 CSS Grid、Flexbox、漸層、動畫等

## 資料格式

TRA_stations.json 包含以下欄位：
- `StationUID`：車站唯一識別碼
- `StationID`：車站編號
- `StationName`：車站名稱（中文/英文）
- `StationPosition`：車站位置（經緯度）
- `StationAddress`：車站地址
- `StationPhone`：車站電話
- `StationClass`：車站等級
- `StationURL`：車站網址

TRA_station-train-schedule.json 包含以下欄位：
- `StationID`：車站編號
- `StationName`：車站名稱
- `Direction`：行駛方向（0=北上，1=南下）
- `Timetables`：時刻表陣列
  - `TrainNo`：車次號碼
  - `TrainTypeName`：車種名稱
  - `DestinationStationName`：目的地車站
  - `DepartureTime`：發車時間
  - `ArrivalTime`：到站時間

## 瀏覽器支援

- Chrome 60+
- Firefox 55+
- Safari 12+
- Edge 79+

## 授權

本專案使用台鐵公開資料，僅供學習和研究使用。 