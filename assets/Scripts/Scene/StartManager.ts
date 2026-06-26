/**
 * @module StartManager
 * @description 开始场景管理器 - 游戏开始菜单
 * 
 * 职责：
 * 1. 显示开始菜单 UI
 * 2. 监听玩家点击事件
 * 3. 点击后淡入淡出过渡到战斗场景
 * 
 * 使用方式：
 * 作为 Component 添加到 Start 场景的 Canvas 节点上
 */

import { _decorator, Component, Node, director } from 'cc'
import { SCENE_ENUM } from '../../Enum'
import FaderManager from '../../Runtime/FaderManager'
const { ccclass } = _decorator

/**
 * 开始场景管理器类
 */
@ccclass('StartManager')
export class StartManager extends Component {
  /**
   * onLoad - 组件加载时调用
   * 流程：
   * 1. 预加载战斗场景（加快进入速度）
   * 2. 淡出黑屏（显示开始菜单）
   * 3. 监听触摸开始事件
   */
  onLoad() {
    director.preloadScene(SCENE_ENUM.Battle)  // 预加载战斗场景
    FaderManager.Instance.fadeOut(1000)  // 淡出黑屏（1 秒）

    // 监听触摸事件（点击任意位置开始游戏）
    this.node.once(Node.EventType.TOUCH_START, this.handleStart, this)
  }

  /**
   * handleStart - 处理开始游戏
   * 流程：
   * 1. 淡入黑屏
   * 2. 加载战斗场景
   */
  async handleStart() {
    await FaderManager.Instance.fadeIn(300)  // 淡入黑屏（300ms）
    director.loadScene(SCENE_ENUM.Battle)  // 加载战斗场景
  }
}
