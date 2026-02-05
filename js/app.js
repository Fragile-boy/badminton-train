/**
 * 主应用逻辑
 * 协调各模块，处理UI交互
 */

// 全局变量
let speechManager;
let trainingController;
let currentConfig;

// DOM元素
const elements = {
    // 场地
    court: null,
    courtCells: null,

    // 按钮
    startBtn: null,
    pauseBtn: null,
    stopBtn: null,
    saveSettingsBtn: null,

    // 显示
    countdownDisplay: null,
    statusMessage: null,
    currentSet: null,
    currentCount: null,

    // 设置
    settingsToggle: null,
    settingsContent: null,
    trainingMode: null,
    repsPerSet: null,
    totalSets: null,
    restTime: null,
    activeMin: null,
    activeMax: null,
    passiveMin: null,
    passiveMax: null,
    backCompensation: null,
    midRatio: null,
    midCompensation: null,
    activeRatio: null,
    speedUpRatio: null,
    speedUpTime: null,
    randomRatioGroup: null
};

/**
 * 初始化应用
 */
function init() {
    // 获取DOM元素
    getDOMElements();

    // 初始化语音管理器
    speechManager = new SpeechManager();

    // 加载设置
    loadSettings();

    // 绑定事件
    bindEvents();

    // 注册Service Worker
    registerServiceWorker();

    console.log('应用初始化完成');
}

/**
 * 获取DOM元素
 */
function getDOMElements() {
    elements.court = document.getElementById('court');
    elements.courtCells = document.querySelectorAll('.court-cell');

    elements.startBtn = document.getElementById('start-btn');
    elements.pauseBtn = document.getElementById('pause-btn');
    elements.stopBtn = document.getElementById('stop-btn');
    elements.saveSettingsBtn = document.getElementById('save-settings-btn');

    elements.countdownDisplay = document.getElementById('countdown-display');
    elements.statusMessage = document.getElementById('status-message');
    elements.currentSet = document.getElementById('current-set');
    elements.currentCount = document.getElementById('current-count');

    elements.settingsToggle = document.getElementById('settings-toggle');
    elements.settingsContent = document.getElementById('settings-content');
    elements.trainingMode = document.getElementById('training-mode');
    elements.repsPerSet = document.getElementById('reps-per-set');
    elements.totalSets = document.getElementById('total-sets');
    elements.restTime = document.getElementById('rest-time');
    elements.activeMin = document.getElementById('active-min');
    elements.activeMax = document.getElementById('active-max');
    elements.passiveMin = document.getElementById('passive-min');
    elements.passiveMax = document.getElementById('passive-max');
    elements.backCompensation = document.getElementById('back-compensation');
    elements.midRatio = document.getElementById('mid-ratio');
    elements.midCompensation = document.getElementById('mid-compensation');
    elements.activeRatio = document.getElementById('active-ratio');
    elements.speedUpRatio = document.getElementById('speed-up-ratio');
    elements.speedUpTime = document.getElementById('speed-up-time');
    elements.randomRatioGroup = document.getElementById('random-ratio-group');
}

/**
 * 绑定事件
 */
function bindEvents() {
    // 开始按钮
    elements.startBtn.addEventListener('click', startTraining);

    // 暂停按钮
    elements.pauseBtn.addEventListener('click', pauseTraining);

    // 停止按钮
    elements.stopBtn.addEventListener('click', stopTraining);

    // 保存设置按钮
    elements.saveSettingsBtn.addEventListener('click', saveSettings);

    // 设置面板折叠
    elements.settingsToggle.addEventListener('click', toggleSettings);

    // 训练模式变化
    elements.trainingMode.addEventListener('change', onModeChange);
}

/**
 * 开始训练
 */
function startTraining() {
    // 读取配置
    currentConfig = getConfig();

    // 创建训练控制器
    trainingController = new TrainingController(currentConfig);

    // 设置事件回调
    trainingController.on('positionChange', onPositionChange);
    trainingController.on('countdown', onCountdown);
    trainingController.on('progress', onProgress);
    trainingController.on('rest', onRest);
    trainingController.on('complete', onComplete);

    // 更新UI
    elements.startBtn.classList.add('hidden');
    elements.pauseBtn.classList.remove('hidden');
    elements.stopBtn.classList.remove('hidden');
    disableSettings();

    // 开始训练
    trainingController.start();
}

/**
 * 暂停/继续训练
 */
function pauseTraining() {
    if (!trainingController) return;

    if (trainingController.state.isPaused) {
        // 继续
        trainingController.resume();
        elements.pauseBtn.textContent = '暂停';
        elements.statusMessage.textContent = '';
    } else {
        // 暂停
        trainingController.pause();
        elements.pauseBtn.textContent = '继续';
        elements.statusMessage.textContent = '已暂停';
        clearHighlight();
    }
}

/**
 * 停止训练
 */
function stopTraining() {
    if (!trainingController) return;

    trainingController.stop();
    resetUI();
}

/**
 * 位置变化事件
 */
function onPositionChange(position) {
    // 清除之前的高亮
    clearHighlight();

    // 高亮当前位置
    const cell = document.querySelector(`[data-position="${position.id}"]`);
    if (cell) {
        cell.classList.add('active');
    }

    // 语音播报
    speechManager.speak(position.name);
}

/**
 * 倒计时事件
 */
function onCountdown(count) {
    if (count > 0) {
        // 显示倒计时
        elements.countdownDisplay.textContent = count;
        elements.countdownDisplay.classList.remove('hidden');
        elements.statusMessage.textContent = '';

        // 语音播报
        speechManager.speak(count.toString());
    } else {
        // 倒计时结束
        elements.countdownDisplay.classList.add('hidden');
        elements.statusMessage.textContent = '开始！';
        speechManager.speak('开始');

        setTimeout(() => {
            elements.statusMessage.textContent = '';
        }, 1000);
    }
}

/**
 * 进度更新事件
 */
function onProgress(currentRep, totalReps, currentSet, totalSets) {
    elements.currentSet.textContent = `第 ${currentSet} 组`;
    elements.currentCount.textContent = `${currentRep} / ${totalReps} 次`;
}

/**
 * 休息事件
 */
function onRest(remainingTime, isStart) {
    clearHighlight();

    if (isStart) {
        elements.statusMessage.textContent = `休息中... ${remainingTime} 秒`;
        speechManager.speak('休息');
    } else {
        elements.statusMessage.textContent = `休息中... ${remainingTime} 秒`;
    }
}

/**
 * 训练完成事件
 */
function onComplete() {
    clearHighlight();
    elements.statusMessage.textContent = '训练完成！';
    speechManager.speak('训练完成');

    setTimeout(() => {
        resetUI();
    }, 2000);
}

/**
 * 清除高亮
 */
function clearHighlight() {
    elements.courtCells.forEach(cell => {
        cell.classList.remove('active');
    });
}

/**
 * 重置UI
 */
function resetUI() {
    elements.startBtn.classList.remove('hidden');
    elements.pauseBtn.classList.add('hidden');
    elements.stopBtn.classList.add('hidden');
    elements.pauseBtn.textContent = '暂停';

    elements.countdownDisplay.classList.add('hidden');
    elements.statusMessage.textContent = '';

    elements.currentSet.textContent = '第 1 组';
    elements.currentCount.textContent = '0 / 20 次';

    clearHighlight();
    enableSettings();
}

/**
 * 获取配置
 */
function getConfig() {
    return {
        mode: elements.trainingMode.value,
        repsPerSet: parseInt(elements.repsPerSet.value),
        totalSets: parseInt(elements.totalSets.value),
        restTime: parseInt(elements.restTime.value),
        activeInterval: {
            min: parseFloat(elements.activeMin.value),
            max: parseFloat(elements.activeMax.value)
        },
        passiveInterval: {
            min: parseFloat(elements.passiveMin.value),
            max: parseFloat(elements.passiveMax.value)
        },
        backCompensation: parseFloat(elements.backCompensation.value),
        midRatio: parseInt(elements.midRatio.value),
        midCompensation: parseFloat(elements.midCompensation.value),
        activeRatio: parseInt(elements.activeRatio.value),
        speedUpRatio: parseInt(elements.speedUpRatio.value),
        speedUpTime: parseFloat(elements.speedUpTime.value)
    };
}

/**
 * 保存设置
 */
function saveSettings() {
    const config = getConfig();
    localStorage.setItem('trainingConfig', JSON.stringify(config));

    // 显示提示
    const originalText = elements.saveSettingsBtn.textContent;
    elements.saveSettingsBtn.textContent = '已保存！';
    setTimeout(() => {
        elements.saveSettingsBtn.textContent = originalText;
    }, 1000);
}

/**
 * 加载设置
 */
function loadSettings() {
    const saved = localStorage.getItem('trainingConfig');
    if (saved) {
        const config = JSON.parse(saved);

        elements.trainingMode.value = config.mode || 'active';
        elements.repsPerSet.value = config.repsPerSet || 20;
        elements.totalSets.value = config.totalSets || 1;
        elements.restTime.value = config.restTime || 30;
        elements.activeMin.value = config.activeInterval?.min || 2;
        elements.activeMax.value = config.activeInterval?.max || 3;
        elements.passiveMin.value = config.passiveInterval?.min || 1;
        elements.passiveMax.value = config.passiveInterval?.max || 1.5;
        elements.backCompensation.value = config.backCompensation || 0.3;
        elements.midRatio.value = config.midRatio || 20;
        elements.midCompensation.value = config.midCompensation || -0.5;
        elements.activeRatio.value = config.activeRatio || 70;
        elements.speedUpRatio.value = config.speedUpRatio || 10;
        elements.speedUpTime.value = config.speedUpTime || -0.5;
    }

    // 更新UI
    onModeChange();
}

/**
 * 训练模式变化
 */
function onModeChange() {
    const mode = elements.trainingMode.value;
    if (mode === 'random') {
        elements.randomRatioGroup.style.display = 'block';
    } else {
        elements.randomRatioGroup.style.display = 'none';
    }
}

/**
 * 折叠/展开设置
 */
function toggleSettings() {
    elements.settingsContent.classList.toggle('collapsed');
    elements.settingsToggle.classList.toggle('collapsed');
}

/**
 * 禁用设置
 */
function disableSettings() {
    const inputs = elements.settingsContent.querySelectorAll('input, select, button');
    inputs.forEach(input => input.disabled = true);
}

/**
 * 启用设置
 */
function enableSettings() {
    const inputs = elements.settingsContent.querySelectorAll('input, select, button');
    inputs.forEach(input => input.disabled = false);
}

/**
 * 注册Service Worker
 */
function registerServiceWorker() {
    if ('serviceWorker' in navigator) {
        navigator.serviceWorker.register('./sw.js')
            .then(registration => {
                console.log('Service Worker 注册成功:', registration);
            })
            .catch(error => {
                console.log('Service Worker 注册失败:', error);
            });
    }
}

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', init);
