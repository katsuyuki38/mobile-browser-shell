(() => {
  const tabLinks = document.querySelectorAll('.tab-link');
  const screens = document.querySelectorAll('.screen');
  const ctaStart = document.getElementById('cta-start');
  const refreshNewsBtn = document.getElementById('refresh-news');
  const newsList = document.getElementById('news-list');
  const addTaskBtn = document.getElementById('add-task');
  const taskList = document.getElementById('task-list');
  const lowendToggle = document.getElementById('toggle-lowend');
  const contrastToggle = document.getElementById('toggle-contrast');
  const offlineToggle = document.getElementById('toggle-offline');
  const shareInput = document.getElementById('share-url');
  const shareBtn = document.getElementById('share-btn');
  const copyBtn = document.getElementById('copy-btn');
  const camStartBtn = document.getElementById('cam-start');
  const camDetectBtn = document.getElementById('cam-detect');
  const camStopBtn = document.getElementById('cam-stop');
  const camStatus = document.getElementById('cam-status');
  const camLog = document.getElementById('cam-log');
  const camVideo = document.getElementById('cam-video');
  const camCanvas = document.getElementById('cam-canvas');
  const camCtx = camCanvas ? camCanvas.getContext('2d') : null;
  const camSnapBtn = document.getElementById('cam-snap');
  const camThreshold = document.getElementById('cam-threshold');
  const camFps = document.getElementById('cam-fps');
  let camStream = null;
  let camModel = null;
  let detecting = false;
  let detectRaf = null;
  let detectTimer = null;
  let currentScreen = 'home';
  let detectIntervalMs = 200; // throttle detection for battery
  let lastPredictions = [];
  let targetFps = 5;
  const labelMap = {
    person: '人',
    bicycle: '自転車',
    car: '車',
    motorcycle: 'バイク',
    airplane: '飛行機',
    bus: 'バス',
    train: '電車',
    truck: 'トラック',
    boat: 'ボート',
    trafficLight: '信号機',
    fireHydrant: '消火栓',
    stopSign: '一時停止標識',
    parkingMeter: 'パーキングメーター',
    bench: 'ベンチ',
    bird: '鳥',
    cat: '猫',
    dog: '犬',
    horse: '馬',
    sheep: '羊',
    cow: '牛',
    elephant: 'ゾウ',
    bear: 'クマ',
    zebra: 'シマウマ',
    giraffe: 'キリン',
    backpack: 'バックパック',
    umbrella: '傘',
    handbag: 'ハンドバッグ',
    tie: 'ネクタイ',
    suitcase: 'スーツケース',
    frisbee: 'フリスビー',
    skis: 'スキー板',
    snowboard: 'スノボ',
    sportsBall: 'ボール',
    kite: 'カイト',
    baseballBat: 'バット',
    baseballGlove: 'グローブ',
    skateboard: 'スケボー',
    surfboard: 'サーフボード',
    tennisRacket: 'テニスラケット',
    bottle: 'ボトル',
    wineGlass: 'ワイングラス',
    cup: 'カップ',
    fork: 'フォーク',
    knife: 'ナイフ',
    spoon: 'スプーン',
    bowl: 'ボウル',
    banana: 'バナナ',
    apple: 'リンゴ',
    sandwich: 'サンドイッチ',
    orange: 'オレンジ',
    broccoli: 'ブロッコリー',
    carrot: 'ニンジン',
    hotDog: 'ホットドッグ',
    pizza: 'ピザ',
    donut: 'ドーナツ',
    cake: 'ケーキ',
    chair: '椅子',
    couch: 'ソファ',
    pottedPlant: '植木鉢',
    bed: 'ベッド',
    diningTable: 'ダイニングテーブル',
    toilet: 'トイレ',
    tv: 'テレビ',
    laptop: 'ノートPC',
    mouse: 'マウス',
    remote: 'リモコン',
    keyboard: 'キーボード',
    cellPhone: 'スマホ',
    microwave: '電子レンジ',
    oven: 'オーブン',
    toaster: 'トースター',
    sink: 'シンク',
    refrigerator: '冷蔵庫',
    book: '本',
    clock: '時計',
    vase: '花瓶',
    scissors: 'はさみ',
    teddyBear: 'ぬいぐるみ',
    hairDrier: 'ドライヤー',
    toothbrush: '歯ブラシ',
  };
  const labelJa = (cls) => labelMap[cls] || cls;

  function switchScreen(target) {
    currentScreen = target || 'home';
    screens.forEach((screen) => {
      screen.classList.toggle('active', screen.dataset.screen === currentScreen);
    });
    tabLinks.forEach((tab) => {
      tab.classList.toggle('active', tab.dataset.screen === currentScreen);
    });
    if (target) {
      window.location.hash = `#${target}`;
    }
  }

  tabLinks.forEach((tab) => tab.addEventListener('click', () => switchScreen(tab.dataset.screen)));
  const initialScreen = (window.location.hash || '').replace('#', '') || 'home';
  switchScreen(initialScreen);

  if (ctaStart) {
    ctaStart.addEventListener('click', () => switchScreen('tasks'));
  }

  const sampleHeadlines = [
    'パフォーマンスログを記録しました',
    'タップレイテンシが改善されました',
    '新しいカラーアクセントを追加',
    'モバイルシェルがβ公開中',
  ];

  function refreshNews() {
    if (!newsList) return;
    newsList.innerHTML = '';
    sampleHeadlines
      .slice()
      .sort(() => Math.random() - 0.5)
      .slice(0, 3)
      .forEach((headline, idx) => {
        const li = document.createElement('li');
        li.innerHTML = `<strong>${headline}</strong><span class="meta">${idx + 1}分前</span>`;
        newsList.appendChild(li);
      });
  }

  if (refreshNewsBtn) refreshNewsBtn.addEventListener('click', refreshNews);
  refreshNews();

  function addTask() {
    const li = document.createElement('li');
    li.innerHTML = '<label><input type="checkbox" /> 新しいタスク</label><span class="pill">後で</span>';
    taskList.appendChild(li);
  }
  if (addTaskBtn && taskList) addTaskBtn.addEventListener('click', addTask);

  function handleToggle(el, className) {
    document.body.classList.toggle(className, el.checked);
  }
  if (lowendToggle)
    lowendToggle.addEventListener('change', () => {
      handleToggle(lowendToggle, 'low-end');
      updateFps();
    });
  if (contrastToggle) contrastToggle.addEventListener('change', () => handleToggle(contrastToggle, 'high-contrast'));
  if (offlineToggle) offlineToggle.addEventListener('change', () => {
    const msg = offlineToggle.checked ? 'オフラインキャッシュON' : 'オフラインキャッシュOFF';
    console.info(msg);
  });

  async function shareOrCopy(action) {
    const url = shareInput?.value || window.location.href;
    if (!url) return;
    if (action === 'share' && navigator.share) {
      try {
        await navigator.share({ title: 'モバイルシェル', text: 'ブラウザで開く', url });
      } catch (err) {
        console.warn('共有がキャンセルされました', err);
      }
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
    } catch (err) {
      console.warn('クリップボードに書き込めませんでした', err);
    }
  }
  if (shareBtn) shareBtn.addEventListener('click', () => shareOrCopy('share'));
  if (copyBtn) copyBtn.addEventListener('click', () => shareOrCopy('copy'));

  function setCamStatus(text) {
    if (camStatus) camStatus.textContent = text;
  }

  async function startCamera() {
    if (!camVideo) return;
    if (camStream) return;
    try {
      camStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false });
      camVideo.srcObject = camStream;
      await camVideo.play();
      if (camCanvas) {
        camCanvas.width = camVideo.videoWidth || 640;
        camCanvas.height = camVideo.videoHeight || 480;
      }
      setCamStatus('カメラON');
    } catch (err) {
      setCamStatus('カメラが使えません');
      console.error('カメラ取得エラー', err);
    }
  }

  function stopCamera() {
    detecting = false;
    if (detectRaf) cancelAnimationFrame(detectRaf);
    if (detectTimer) clearTimeout(detectTimer);
    detectRaf = null;
    detectTimer = null;
    if (camStream) {
      camStream.getTracks().forEach((t) => t.stop());
      camStream = null;
    }
    if (camCtx && camCanvas) {
      camCtx.clearRect(0, 0, camCanvas.width, camCanvas.height);
    }
    setCamStatus('停止');
  }

  function logDetections(predictions) {
    if (!camLog) return;
    camLog.innerHTML = '';
    if (!predictions.length) {
      const li = document.createElement('li');
      li.className = 'meta';
      li.textContent = '何も検出されませんでした';
      camLog.appendChild(li);
      return;
    }
    predictions.slice(0, 4).forEach((p) => {
      const li = document.createElement('li');
      const label = labelJa(p.class);
      li.innerHTML = `${label} <span class="meta">${Math.round(p.score * 100)}%</span>`;
      camLog.appendChild(li);
    });
  }

  function drawDetections(predictions) {
    if (!camCtx || !camCanvas || !camVideo) return;
    const w = camVideo.videoWidth || camCanvas.width;
    const h = camVideo.videoHeight || camCanvas.height;
    camCanvas.width = w;
    camCanvas.height = h;
    camCtx.clearRect(0, 0, w, h);
    if (camVideo.readyState >= 2) {
      camCtx.drawImage(camVideo, 0, 0, w, h);
    }
    predictions.forEach((p) => {
      const label = labelJa(p.class);
      const [x, y, width, height] = p.bbox;
      camCtx.strokeStyle = '#6cf1c7';
      camCtx.lineWidth = 2;
      camCtx.strokeRect(x, y, width, height);
      camCtx.fillStyle = 'rgba(0,0,0,0.6)';
      camCtx.fillRect(x, y - 18, camCtx.measureText(label).width + 40, 18);
      camCtx.fillStyle = '#e9edf5';
      camCtx.font = '12px Inter, system-ui, sans-serif';
      camCtx.fillText(`${label} ${Math.round(p.score * 100)}%`, x + 4, y - 5);
    });
  }

  async function ensureModel() {
    if (camModel) return camModel;
    setCamStatus('モデル読込中...');
    camModel = await cocoSsd.load({ base: 'lite_mobilenet_v2' });
    setCamStatus('モデル準備OK');
    return camModel;
  }

  async function detectLoop() {
    if (!detecting) return;
    if (!camVideo || camVideo.readyState < 2) {
      detectRaf = requestAnimationFrame(detectLoop);
      return;
    }
    try {
      const minScore = camThreshold ? Number(camThreshold.value || 0.5) : 0.5;
      const predictions = (await camModel.detect(camVideo)).filter((p) => p.score >= minScore);
      lastPredictions = predictions;
      drawDetections(predictions);
      logDetections(predictions);
      setCamStatus(predictions.length ? `${predictions.length}件検出` : '検出なし');
    } catch (err) {
      console.error('検出エラー', err);
      setCamStatus('検出エラー');
    }
    detectTimer = setTimeout(() => {
      detectRaf = requestAnimationFrame(detectLoop);
    }, detectIntervalMs);
  }

  async function startDetect() {
    if (detecting) return;
    updateFps();
    await startCamera();
    await ensureModel();
    detecting = true;
    setCamStatus('検出中...');
    detectLoop();
  }

  if (camStartBtn) camStartBtn.addEventListener('click', startCamera);
  if (camDetectBtn) camDetectBtn.addEventListener('click', startDetect);
  if (camStopBtn) camStopBtn.addEventListener('click', stopCamera);
  if (camThreshold) {
    camThreshold.addEventListener('input', () => {
      if (detecting) setCamStatus(`閾値 ${camThreshold.value}`);
    });
  }

  function updateFps() {
    const baseFps = camFps ? Number(camFps.value || 5) : 5;
    const lowEnd = document.body.classList.contains('low-end');
    targetFps = lowEnd ? Math.min(3, baseFps) : baseFps;
    detectIntervalMs = Math.max(50, Math.round(1000 / targetFps));
  }
  if (camFps) camFps.addEventListener('input', updateFps);
  updateFps();

  async function captureSnapshot() {
    if (!camVideo || !camCanvas) return;
    if (camVideo.readyState < 2) {
      setCamStatus('カメラ準備中');
      return;
    }
    const w = camVideo.videoWidth || camCanvas.width || 640;
    const h = camVideo.videoHeight || camCanvas.height || 480;
    const snap = document.createElement('canvas');
    snap.width = w;
    snap.height = h;
    const ctx = snap.getContext('2d');
    ctx.drawImage(camVideo, 0, 0, w, h);
    lastPredictions.forEach((p) => {
      const label = labelJa(p.class);
      const [x, y, width, height] = p.bbox;
      ctx.strokeStyle = '#6cf1c7';
      ctx.lineWidth = 2;
      ctx.strokeRect(x, y, width, height);
      ctx.fillStyle = 'rgba(0,0,0,0.6)';
      ctx.fillRect(x, y - 18, ctx.measureText(label).width + 40, 18);
      ctx.fillStyle = '#e9edf5';
      ctx.font = '12px Inter, system-ui, sans-serif';
      ctx.fillText(`${label} ${Math.round(p.score * 100)}%`, x + 4, y - 5);
    });
    snap.toBlob(async (blob) => {
      if (!blob) return;
      const file = new File([blob], 'snapshot.png', { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        try {
          await navigator.share({ files: [file], title: 'スナップショット', text: '検出結果のスクリーンショット' });
          return;
        } catch (err) {
          console.warn('共有がキャンセルされました', err);
        }
      }
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'snapshot.png';
      a.click();
      URL.revokeObjectURL(url);
    }, 'image/png');
  }
  if (camSnapBtn) camSnapBtn.addEventListener('click', captureSnapshot);

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('/sw.js').catch((err) => console.warn('Service Worker 登録に失敗しました', err));
    });
  }
})();
