/**
 * @module FaderManager
 * @description 场景过渡效果管理器 - 控制淡入淡出效果
 * 
 * 设计模式：单例模式 + 延迟初始化（Lazy Initialization）
 * 作用：管理场景切换时的黑屏过渡动画
 * 
 * 核心功能：
 * 1. fadeIn - 淡入（屏幕从透明变黑）
 * 2. fadeOut - 淡出（屏幕从黑变透明）
 * 3. mask - 立即变黑（无动画）
 * 
 * 应用场景：
 * - 场景切换时隐藏加载过程
 * - 关卡开始时营造氛围
 * - 游戏结束时过渡
 * 
 * 使用示例：
 * // 场景切换前淡入
 * await FaderManager.Instance.fadeIn(300)
 * 
 * // 加载完成后淡出
 * await FaderManager.Instance.fadeOut(500)
 * 
 * // 立即黑屏
 * await FaderManager.Instance.mask()
 */

import { game, RenderRoot2D } from 'cc'
import Singleton from '../Base/Singleton'
import { DEFAULT_FADE_DURATION, DrawManager } from '../Scripts/UI/DrawManager'
import { createUINode } from '../Utils'

/**
 * 过渡效果管理器
 */
export default class FaderManager extends Singleton {
  // 获取单例实例
  static get Instance() {
    return super.GetInstance<FaderManager>()
  }

  // DrawManager 实例（延迟加载）
  private _fader: DrawManager = null

  /**
   * 获取或创建 DrawManager 实例（延迟初始化）
   * 第一次访问时才创建，避免不必要的开销
   */
  get fader(): DrawManager {
    if (this._fader !== null) {
      return this._fader
    }

    // 创建根节点并添加渲染组件
    const root = createUINode()
    root.addComponent(RenderRoot2D)  // 启用 2D 渲染

    // 创建子节点并添加绘制管理器
    const node = createUINode()
    node.setParent(root)
    this._fader = node.addComponent(DrawManager)
    this._fader.init()  // 初始化绘制上下文
    
    // 设置为常驻节点（场景切换时不销毁）
    game.addPersistRootNode(root)

    return this._fader
  }

  /**
   * 淡入效果（屏幕逐渐变黑）
   * @param duration - 动画时长（毫秒，默认：200ms）
   * @returns Promise 等待动画完成
   */
  async fadeIn(duration: number = DEFAULT_FADE_DURATION) {
    await this.fader.fadeIn(duration)
  }

  /**
   * 淡出效果（屏幕逐渐透明）
   * @param duration - 动画时长（毫秒，默认：200ms）
   * @returns Promise 等待动画完成
   */
  async fadeOut(duration: number = DEFAULT_FADE_DURATION) {
    await this.fader.fadeOut(duration)
  }

  /**
   * 立即黑屏（无动画）
   * @returns Promise 短暂延迟后 resolve
   */
  async mask() {
    await this.fader.mask()
  }
}
