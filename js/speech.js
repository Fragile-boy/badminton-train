/**
 * 语音管理器
 * 封装 Web Speech API，提供语音播报功能
 */
class SpeechManager {
    constructor() {
        // 检查浏览器是否支持语音合成
        this.supported = 'speechSynthesis' in window;

        if (!this.supported) {
            console.warn('浏览器不支持 Web Speech API');
            return;
        }

        this.synth = window.speechSynthesis;
        this.currentUtterance = null;

        // 默认配置
        this.config = {
            lang: 'zh-CN',
            rate: 1.0,      // 语速
            pitch: 1.0,     // 音调
            volume: 1.0     // 音量
        };
    }

    /**
     * 播报文本
     * @param {string} text - 要播报的文本
     * @param {object} options - 可选配置
     */
    speak(text, options = {}) {
        if (!this.supported) {
            console.warn('语音功能不可用');
            return;
        }

        // 停止当前播报
        this.stop();

        // 创建语音对象
        this.currentUtterance = new SpeechSynthesisUtterance(text);

        // 应用配置
        this.currentUtterance.lang = options.lang || this.config.lang;
        this.currentUtterance.rate = options.rate || this.config.rate;
        this.currentUtterance.pitch = options.pitch || this.config.pitch;
        this.currentUtterance.volume = options.volume || this.config.volume;

        // 播报
        this.synth.speak(this.currentUtterance);
    }

    /**
     * 停止当前播报
     */
    stop() {
        if (!this.supported) return;

        if (this.synth.speaking) {
            this.synth.cancel();
        }
    }

    /**
     * 设置语音配置
     * @param {object} config - 配置对象
     */
    setConfig(config) {
        this.config = { ...this.config, ...config };
    }

    /**
     * 检查是否支持语音功能
     * @returns {boolean}
     */
    isSupported() {
        return this.supported;
    }
}
