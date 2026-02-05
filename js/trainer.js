/**
 * 训练控制器
 * 负责生成随机跑位、控制训练节奏、管理训练状态
 */
class TrainingController {
    constructor(config) {
        // 训练配置
        this.config = {
            mode: config.mode || 'active',              // 训练模式: active, passive, random
            repsPerSet: config.repsPerSet || 20,        // 每组次数
            totalSets: config.totalSets || 1,           // 总组数
            restTime: config.restTime || 30,            // 组间休息时间(秒)
            activeInterval: config.activeInterval || { min: 2, max: 3 },    // 主动步伐间隔
            passiveInterval: config.passiveInterval || { min: 1, max: 1.5 }, // 被动步伐间隔
            backCompensation: config.backCompensation || 0.3,  // 后场补偿时间
            midRatio: config.midRatio || 20,            // 中场出现比例
            midCompensation: config.midCompensation || -0.5,  // 中场间隔补偿
            activeRatio: config.activeRatio || 70,      // 随机模式下主动比例
            speedUpRatio: config.speedUpRatio || 10,    // 突然加速比例
            speedUpTime: config.speedUpTime || -0.5     // 突然加速时间
        };

        // 6个位置
        this.positions = [
            { id: 'left-front', name: '左前', isBack: false, isMid: false },
            { id: 'right-front', name: '右前', isBack: false, isMid: false },
            { id: 'left-mid', name: '左中', isBack: false, isMid: true },
            { id: 'right-mid', name: '右中', isBack: false, isMid: true },
            { id: 'left-back', name: '左后', isBack: true, isMid: false },
            { id: 'right-back', name: '右后', isBack: true, isMid: false }
        ];

        // 训练状态
        this.state = {
            isRunning: false,
            isPaused: false,
            currentSet: 1,
            currentRep: 0,
            timer: null
        };

        // 事件回调
        this.callbacks = {
            onPositionChange: null,
            onCountdown: null,
            onProgress: null,
            onRest: null,
            onComplete: null
        };
    }

    /**
     * 设置事件回调
     */
    on(event, callback) {
        if (this.callbacks.hasOwnProperty('on' + event.charAt(0).toUpperCase() + event.slice(1))) {
            this.callbacks['on' + event.charAt(0).toUpperCase() + event.slice(1)] = callback;
        }
    }

    /**
     * 开始训练
     */
    start() {
        if (this.state.isRunning) return;

        this.state.isRunning = true;
        this.state.isPaused = false;
        this.state.currentSet = 1;
        this.state.currentRep = 0;

        // 开始倒计时
        this.startCountdown();
    }

    /**
     * 暂停训练
     */
    pause() {
        this.state.isPaused = true;
        if (this.state.timer) {
            clearTimeout(this.state.timer);
            this.state.timer = null;
        }
    }

    /**
     * 继续训练
     */
    resume() {
        if (!this.state.isPaused) return;
        this.state.isPaused = false;
        this.nextPosition();
    }

    /**
     * 停止训练
     */
    stop() {
        this.state.isRunning = false;
        this.state.isPaused = false;
        if (this.state.timer) {
            clearTimeout(this.state.timer);
            this.state.timer = null;
        }
    }

    /**
     * 开始倒计时 3-2-1
     */
    startCountdown() {
        let count = 3;

        const countdown = () => {
            if (count > 0) {
                if (this.callbacks.onCountdown) {
                    this.callbacks.onCountdown(count);
                }
                count--;
                setTimeout(countdown, 1000);
            } else {
                // 倒计时结束，开始训练
                if (this.callbacks.onCountdown) {
                    this.callbacks.onCountdown(0); // 0 表示开始
                }
                setTimeout(() => {
                    this.nextPosition();
                }, 500);
            }
        };

        countdown();
    }

    /**
     * 生成下一个位置
     */
    nextPosition() {
        if (!this.state.isRunning || this.state.isPaused) return;

        // 检查是否完成当前组
        if (this.state.currentRep >= this.config.repsPerSet) {
            this.finishSet();
            return;
        }

        // 生成随机位置
        const position = this.generatePosition();
        this.state.currentRep++;

        // 触发位置变化事件
        if (this.callbacks.onPositionChange) {
            this.callbacks.onPositionChange(position);
        }

        // 触发进度更新事件
        if (this.callbacks.onProgress) {
            this.callbacks.onProgress(
                this.state.currentRep,
                this.config.repsPerSet,
                this.state.currentSet,
                this.config.totalSets
            );
        }

        // 计算下一次间隔
        const interval = this.calculateInterval(position);

        // 设置定时器
        this.state.timer = setTimeout(() => {
            this.nextPosition();
        }, interval);
    }

    /**
     * 生成随机位置
     */
    generatePosition() {
        const mode = this.getCurrentMode();

        // 根据中场比例决定是否生成中场位置
        const rand = Math.random() * 100;
        let availablePositions;

        if (rand < this.config.midRatio) {
            // 生成中场位置
            availablePositions = this.positions.filter(pos => pos.isMid);
        } else {
            // 生成前场或后场位置（排除中场）
            availablePositions = this.positions.filter(pos => !pos.isMid);
        }

        const randomIndex = Math.floor(Math.random() * availablePositions.length);
        return availablePositions[randomIndex];
    }

    /**
     * 获取当前模式（随机模式需要动态决定）
     */
    getCurrentMode() {
        if (this.config.mode === 'random') {
            // 根据主动比例随机决定
            const rand = Math.random() * 100;
            return rand < this.config.activeRatio ? 'active' : 'passive';
        }
        return this.config.mode;
    }

    /**
     * 计算时间间隔（毫秒）
     */
    calculateInterval(position) {
        const mode = this.getCurrentMode();

        // 获取基础间隔范围
        let intervalRange;
        if (mode === 'active') {
            intervalRange = this.config.activeInterval;
        } else {
            intervalRange = this.config.passiveInterval;
        }

        // 生成基础间隔（随机）
        const baseInterval = intervalRange.min + Math.random() * (intervalRange.max - intervalRange.min);

        // 后场补偿（仅被动模式）
        let compensation = 0;
        if (mode === 'passive' && position.isBack) {
            compensation = this.config.backCompensation;
        }

        // 中场补偿（所有模式）
        if (position.isMid) {
            compensation += this.config.midCompensation;
        }

        // 突然加速（随机）
        const speedUpChance = Math.random() * 100;
        if (speedUpChance < this.config.speedUpRatio) {
            compensation += this.config.speedUpTime; // 减少指定时间
        }

        // 随机波动 ±10%
        const fluctuation = 0.9 + Math.random() * 0.2;

        // 最终间隔
        const finalInterval = (baseInterval + compensation) * fluctuation;

        return finalInterval * 1000; // 转换为毫秒
    }

    /**
     * 完成当前组
     */
    finishSet() {
        // 检查是否还有下一组
        if (this.state.currentSet < this.config.totalSets) {
            // 进入组间休息
            this.startRest();
        } else {
            // 全部完成
            this.complete();
        }
    }

    /**
     * 开始组间休息
     */
    startRest() {
        let remainingTime = this.config.restTime;

        if (this.callbacks.onRest) {
            this.callbacks.onRest(remainingTime, true); // true 表示开始休息
        }

        const restTimer = () => {
            if (!this.state.isRunning || this.state.isPaused) return;

            remainingTime--;

            if (remainingTime > 0) {
                if (this.callbacks.onRest) {
                    this.callbacks.onRest(remainingTime, false);
                }
                this.state.timer = setTimeout(restTimer, 1000);
            } else {
                // 休息结束，开始下一组
                this.state.currentSet++;
                this.state.currentRep = 0;

                // 更新进度
                if (this.callbacks.onProgress) {
                    this.callbacks.onProgress(
                        0,
                        this.config.repsPerSet,
                        this.state.currentSet,
                        this.config.totalSets
                    );
                }

                // 倒计时后开始下一组
                setTimeout(() => {
                    this.startCountdown();
                }, 1000);
            }
        };

        this.state.timer = setTimeout(restTimer, 1000);
    }

    /**
     * 训练完成
     */
    complete() {
        this.state.isRunning = false;
        if (this.callbacks.onComplete) {
            this.callbacks.onComplete();
        }
    }
}
