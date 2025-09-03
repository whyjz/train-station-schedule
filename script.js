// 車站資料
let stationsData = [];
let scheduleData = {};
let markers = [];
let currentFilter = 'all';
let searchTerm = '';

// 車站等級對應
const stationClassNames = {
    '0': '特等站',
    '1': '一等站',
    '2': '二等站',
    '3': '三等站',
    '4': '簡易站',
    '5': '招呼站'
};

// 車站等級顏色
const stationClassColors = {
    '0': '#ff6b6b',
    '1': '#4ecdc4',
    '2': '#45b7d1',
    '3': '#96ceb4',
    '4': '#feca57',
    '5': '#dda0dd'
};

// 初始化地圖
const map = L.map('map').setView([23.5, 121], 7);

// 添加地圖圖層
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© OpenStreetMap contributors'
}).addTo(map);

        // 載入車站資料
        async function loadStationsData() {
            try {
                const response = await fetch('TRA_stations.json');
                const data = await response.json();
                stationsData = data.Stations;
                
                console.log('車站資料載入完成，共載入', stationsData.length, '個車站');
                
                // 載入時刻表資料
                await loadScheduleData();
                
                // 更新統計資訊
                document.getElementById('total-stations').textContent = stationsData.length;
                
                // 添加車站標記
                addStationMarkers();
                
                // 生成側邊欄車站列表
                generateStationList();
                
            } catch (error) {
                console.error('載入車站資料時發生錯誤:', error);
                alert('載入車站資料失敗，請檢查 TRA_stations.json 檔案是否存在');
            }
        }

// 載入時刻表資料
async function loadScheduleData() {
    try {
        const response = await fetch('TRA_station-train-schedule.json');
        const data = await response.json();
        
        console.log('原始時刻表資料結構:', data.StationTimetables.length, '個項目');
        
        // 將時刻表資料按車站ID整理
        data.StationTimetables.forEach(stationSchedule => {
            const stationId = stationSchedule.StationID;
            const direction = stationSchedule.Direction;
            
            if (!scheduleData[stationId]) {
                scheduleData[stationId] = {
                    StationID: stationId,
                    StationName: stationSchedule.StationName,
                    Timetables: []
                };
            }
            
            // 將該方向的時刻表合併到車站資料中，並為每個車次添加方向資訊
            stationSchedule.Timetables.forEach(train => {
                train.Direction = direction; // 為每個車次添加方向資訊
                scheduleData[stationId].Timetables.push(train);
            });
        });
        
        console.log('時刻表資料載入完成，共載入', Object.keys(scheduleData).length, '個車站的時刻表');
        console.log('基隆站範例資料:', scheduleData['0900']);
        console.log('基隆站時刻表數量:', scheduleData['0900']?.Timetables?.length || 0);
        
        // 重新生成地圖標記以更新顏色
        addStationMarkers();
    } catch (error) {
        console.error('載入時刻表資料時發生錯誤:', error);
        console.log('將繼續使用基本車站資訊');
    }
}

// 根據班次數量決定標記顏色
function getMarkerColorByTrainCount(trainCount) {
    if (trainCount === 0) return '#8B0000'; // 深紅色 - 無班次
    if (trainCount <= 10) return '#DC143C'; // 深紅色 - 很少班次
    if (trainCount <= 30) return '#FF4500'; // 橙紅色 - 較少班次
    if (trainCount <= 60) return '#FF8C00'; // 橙色 - 中等班次
    if (trainCount <= 100) return '#FFD700'; // 金色 - 較多班次
    if (trainCount <= 150) return '#32CD32'; // 綠色 - 很多班次
    return '#00FF00'; // 亮綠色 - 非常多班次
}

// 在地圖上添加車站標記
function addStationMarkers() {
    // 清除現有標記
    markers.forEach(marker => map.removeLayer(marker));
    markers = [];
    
    stationsData.forEach(station => {
        const { PositionLon, PositionLat } = station.StationPosition;
        const stationName = station.StationName.Zh_tw;
        const stationClass = station.StationClass;
        const stationAddress = station.StationAddress;
        const stationPhone = station.StationPhone;
        
        // 根據班次數量決定顏色
        const schedule = scheduleData[station.StationID];
        const trainCount = schedule ? schedule.Timetables.length : 0;
        const markerColor = getMarkerColorByTrainCount(trainCount);
        
        // 計算各方向的班次數
        const direction0Count = schedule ? schedule.Timetables.filter(train => train.Direction === 0).length : 0;
        const direction1Count = schedule ? schedule.Timetables.filter(train => train.Direction === 1).length : 0;
        
        // 創建標記
        const marker = L.circleMarker([PositionLat, PositionLon], {
            radius: getMarkerRadius(stationClass),
            fillColor: markerColor,
            color: '#fff',
            weight: 2,
            opacity: 1,
            fillOpacity: 0.8
        });
        
        // 添加彈出視窗
        const popupContent = `
            <div style="text-align: center;">
                <h3 style="margin: 0 0 10px 0; color: #333;">${stationName}</h3>
                <p style="margin: 5px 0; font-size: 12px;"><strong>等級:</strong> ${stationClassNames[stationClass]}</p>
                <p style="margin: 5px 0; font-size: 12px;"><strong>班次數:</strong> 方向 0: ${direction0Count} 班 | 方向 1: ${direction1Count} 班</p>
                <p style="margin: 5px 0; font-size: 12px;"><strong>地址:</strong> ${stationAddress}</p>
                ${stationPhone ? `<p style="margin: 5px 0; font-size: 12px;"><strong>電話:</strong> ${stationPhone}</p>` : ''}
                <div style="margin-top: 15px; border-top: 1px solid #eee; padding-top: 10px;">
                    <button onclick="showSchedule('${station.StationID}', '${stationName}')" style="background: #667eea; color: white; border: none; padding: 8px 15px; border-radius: 15px; cursor: pointer; font-size: 12px;">
                        📅 查看時刻表
                    </button>
                </div>
            </div>
        `;
        
        marker.bindPopup(popupContent);
        
        // 點擊標記時在側邊欄中高亮對應車站
        marker.on('click', () => {
            highlightStationInList(station.StationID);
        });
        
        markers.push(marker);
        map.addLayer(marker);
    });
}

// 根據車站等級決定標記大小
function getMarkerRadius(stationClass) {
    const baseRadius = 6;
    const classMultiplier = {
        '0': 2.5,  // 特等站
        '1': 2.0,  // 一等站
        '2': 1.5,  // 二等站
        '3': 1.2,  // 三等站
        '4': 1.0,  // 簡易站
        '5': 0.8   // 招呼站
    };
    return baseRadius * (classMultiplier[stationClass] || 1);
}

// 生成側邊欄車站列表
function generateStationList() {
    const stationList = document.getElementById('station-list');
    stationList.innerHTML = '';
    
    const filteredStations = getFilteredStations();
    
    filteredStations.forEach(station => {
        const stationItem = document.createElement('div');
        stationItem.className = 'station-item';
        stationItem.setAttribute('data-station-id', station.StationID);
        
        stationItem.innerHTML = `
            <div class="station-name">
                ${station.StationName.Zh_tw}
                <span class="station-class class-${station.StationClass}">${stationClassNames[station.StationClass]}</span>
            </div>
            <div class="station-info">
                ${station.StationAddress}<br>
                ${station.StationPhone ? `電話: ${station.StationPhone}` : ''}
            </div>
        `;
        
        // 點擊車站項目時定位到地圖
        stationItem.addEventListener('click', () => {
            const { PositionLon, PositionLat } = station.StationPosition;
            map.setView([PositionLat, PositionLon], 15);
            
            // 找到對應的標記並打開彈出視窗
            const marker = markers.find(m => {
                const latlng = m.getLatLng();
                return latlng.lat === PositionLat && latlng.lng === PositionLon;
            });
            
            if (marker) {
                marker.openPopup();
            }
        });
        
        stationList.appendChild(stationItem);
    });
    
    updateVisibleStationsCount();
}

// 獲取篩選後的車站
function getFilteredStations() {
    return stationsData.filter(station => {
        const matchesFilter = currentFilter === 'all' || station.StationClass === currentFilter;
        const matchesSearch = searchTerm === '' || 
            station.StationName.Zh_tw.toLowerCase().includes(searchTerm.toLowerCase()) ||
            station.StationName.En.toLowerCase().includes(searchTerm.toLowerCase());
        
        return matchesFilter && matchesSearch;
    });
}

// 更新顯示的車站數量
function updateVisibleStationsCount() {
    const visibleCount = getFilteredStations().length;
    document.getElementById('visible-stations').textContent = visibleCount;
}

// 在側邊欄中高亮車站
function highlightStationInList(stationId) {
    // 移除所有高亮
    document.querySelectorAll('.station-item').forEach(item => {
        item.style.background = '';
    });
    
    // 高亮對應車站
    const targetItem = document.querySelector(`[data-station-id="${stationId}"]`);
    if (targetItem) {
        targetItem.style.background = '#e3f2fd';
        targetItem.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
}

// 搜尋功能
document.getElementById('search-input').addEventListener('input', (e) => {
    searchTerm = e.target.value;
    generateStationList();
});

// 篩選功能
document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
        // 移除所有按鈕的 active 狀態
        document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
        
        // 添加當前按鈕的 active 狀態
        e.target.classList.add('active');
        
        // 更新篩選條件
        currentFilter = e.target.getAttribute('data-class');
        generateStationList();
    });
});

// 載入資料
loadStationsData();

// 顯示時刻表函數
function showSchedule(stationId, stationName) {
    const schedule = scheduleData[stationId];
    if (!schedule) {
        alert('此車站目前沒有時刻表資料');
        return;
    }
    
    console.log('顯示時刻表:', stationId, stationName, schedule);
    
    // 創建時刻表彈出視窗
    const scheduleModal = document.createElement('div');
    scheduleModal.className = 'schedule-modal';
    scheduleModal.innerHTML = `
        <div class="schedule-content">
            <div class="schedule-header">
                <h2>${stationName} 時刻表</h2>
                <button onclick="closeSchedule()" class="close-btn">&times;</button>
            </div>
            <div class="schedule-tabs">
                <button class="tab-btn active" onclick="switchTab('north')">方向0</button>
                <button class="tab-btn" onclick="switchTab('south')">方向1</button>
            </div>
            <div class="schedule-body">
                <div id="north-schedule" class="schedule-tab active">
                    ${generateScheduleTable(schedule, 0)}
                </div>
                <div id="south-schedule" class="schedule-tab">
                    ${generateScheduleTable(schedule, 1)}
                </div>
            </div>
        </div>
    `;
    
    document.body.appendChild(scheduleModal);
}

// 關閉時刻表視窗
function closeSchedule() {
    const modal = document.querySelector('.schedule-modal');
    if (modal) {
        modal.remove();
    }
}

// 切換方向標籤
function switchTab(direction) {
    // 更新標籤狀態
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
    // 找到對應的按鈕並設為active
    const activeBtn = document.querySelector(`.tab-btn[onclick*="${direction}"]`);
    if (activeBtn) activeBtn.classList.add('active');
    
    // 更新內容顯示
    document.querySelectorAll('.schedule-tab').forEach(tab => tab.classList.remove('active'));
    document.getElementById(direction + '-schedule').classList.add('active');
}

// 生成時刻表表格
function generateScheduleTable(schedule, direction) {
    console.log('生成時刻表，方向:', direction, '時刻表數量:', schedule.Timetables.length);
    
    if (!schedule.Timetables || schedule.Timetables.length === 0) {
        return '<p style="text-align: center; color: #666; padding: 20px;">此方向無班次</p>';
    }
    
    // 過濾指定方向的班次
    const filteredTrains = schedule.Timetables.filter(train => train.Direction === direction);
    
    if (filteredTrains.length === 0) {
        return '<p style="text-align: center; color: #666; padding: 20px;">此方向無班次</p>';
    }
    
    let tableHTML = `
        <div class="schedule-table">
            <table>
                <thead>
                    <tr>
                        <th>車次</th>
                        <th>車種</th>
                        <th>目的地</th>
                        <th>發車時間</th>
                    </tr>
                </thead>
                <tbody>
    `;
    
    // 顯示所有班次
    filteredTrains.forEach(train => {
        const trainTypeColor = getTrainTypeColor(train.TrainTypeCode);
        tableHTML += `
            <tr>
                <td><strong>${train.TrainNo}</strong></td>
                <td><span class="train-type" style="background: ${trainTypeColor}">${train.TrainTypeName.Zh_tw}</span></td>
                <td>${train.DestinationStationName.Zh_tw}</td>
                <td>${train.DepartureTime}</td>
            </tr>
        `;
    });
    
    tableHTML += `
                </tbody>
            </table>
            <div style="text-align: center; color: #666; font-size: 12px; margin-top: 10px;">
                共 ${filteredTrains.length} 班次
            </div>
        </div>
    `;
    
    return tableHTML;
}

// 根據車種代碼取得顏色
function getTrainTypeColor(trainTypeCode) {
    const colors = {
        '1': '#ff6b6b',  // 太魯閣
        '2': '#4ecdc4',  // 普悠瑪
        '3': '#45b7d1',  // 自強
        '4': '#96ceb4',  // 莒光
        '5': '#feca57',  // 復興
        '6': '#dda0dd',  // 區間
        '7': '#ff9ff3',  // 普快
        '8': '#54a0ff',  // 觀光列車
        '9': '#5f27cd',  // 貨物列車
        '10': '#00d2d3'  // 區間快
    };
    return colors[trainTypeCode] || '#95a5a6';
} 