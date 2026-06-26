/**
 * @module ShakeManager
 * @description 屏幕震动管理器 - 实现屏幕震动特效
 *
 * 作用：
 * 1. 监听屏幕震动事件
 * 2. 使用正弦函数实现平滑震动效果
 * 3. 支持上、下、左、右四个方向的震动
 *
 * 使用方式：
 * 添加到 BattleManager 的 stage 节点上
 * 通过 EventManager.emit(EVENT_ENUM.SCREEN_SHAKE, type) 触发
 */

import { Component, game, _decorator } from 'cc'
import { EVENT_ENUM, SHAKE_TYPE_ENUM } from '../../Enum'
import EventManager from '../../Runtime/EventManager'
const { ccclass } = _decorator

/**
 * 屏幕震动管理器
 * 使用正弦函数实现周期性震动效果
 * 公式：y = A * sin(wx + f)
 * - A: 振幅（震动幅度）
 * - w: 频率（震动速度）
 * - f: 初相位
 */
@ccclass('ShakeManager')
export class ShakeManager extends Component {
  private isShaking: boolean  // 是否正在震动
  private shakeType: SHAKE_TYPE_ENUM  // 震动方向类型
  private oldTime: number  // 震动开始时间（毫秒）
  private oldPos: { x: number; y: number } = { x: 0, y: 0 }  // 震动前的位置

  /**
   * onLoad - 组件加载时注册震动事件监听
   */
  onLoad() {
    EventManager.Instance.on(EVENT_ENUM.SCREEN_SHAKE, this.onShake, this)
  }

  /**
   * onDestroy - 组件销毁时注销事件监听
   */
  onDestroy() {
    EventManager.Instance.off(EVENT_ENUM.SCREEN_SHAKE, this.onShake)
  }

  /**
   * stop - 停止震动
   * 将震动标志设为 false
   */
  stop() {
    this.isShaking = false
  }

  /**
   * onShake - 开始震动
   * @param type - 震动方向类型（TOP/BOTTOM/LEFT/RIGHT）
   *
   * 如果已经在震动中，则忽略本次请求
   * 记录震动开始时间和初始位置
   */
  onShake(type: SHAKE_TYPE_ENUM) {
    if (this.isShaking) {
      return  // 已在震动中，忽略
    }
    this.isShaking = true  // 开始震动
    this.shakeType = type  // 记录震动方向
    this.oldTime = game.totalTime  // 记录开始时间
    this.oldPos.x = this.node.position.x  // 记录原始 X 坐标
    this.oldPos.y = this.node.position.y  // 记录原始 Y 坐标
  }

  /**
   * update - 每帧更新（由游戏引擎自动调用）
   * 调用震动更新逻辑
   */
  update() {
    this.onShakeUpdate()
  }

  /**
   * onShakeUpdate - 震动更新逻辑
   *
   * 正弦震动原理：
   * - 振幅（shakeAmount）：1.6，控制震动距离
   * - 持续时间（duration）：200 毫秒
   * - 频率（frequency）：12，控制震动周期
   *
   * 震动公式：offset = shakeAmount * sin(frequency * π * currentTime)
   *
   * 根据方向在原始位置上叠加震动偏移量
   */
  onShakeUpdate() {
    if (this.isShaking) {
      // 振幅（震动距离）
      const shakeAmount = 1.6
      // 持续时间（毫秒）
      const duration = 200
      // 频率（震动速度）
      const frequency = 12
      // 当前已震动时间（秒）
      const curSecond = (game.totalTime - this.oldTime) / 1000
      // 总震动时间（秒）
      const totalSecond = duration / 1000
      // 计算当前偏移量（正弦函数）
      const offset = shakeAmount * Math.sin(frequency * Math.PI * curSecond)

      // 根据震动方向移动节点
      if (this.shakeType === SHAKE_TYPE_ENUM.TOP) {
        // 向上震动：Y 轴负方向偏移
        this.node.setPosition(this.oldPos.x, this.oldPos.y - offset)
      } else if (this.shakeType === SHAKE_TYPE_ENUM.BOTTOM) {
        // 向下震动：Y 轴正方向偏移
        this.node.setPosition(this.oldPos.x, this.oldPos.y + offset)
      } else if (this.shakeType === SHAKE_TYPE_ENUM.LEFT) {
        // 向左震动：X 轴负方向偏移
        this.node.setPosition(this.oldPos.x - offset, this.oldPos.y)
      } else if (this.shakeType === SHAKE_TYPE_ENUM.RIGHT) {
        // 向右震动：X 轴正方向偏移
        this.node.setPosition(this.oldPos.x + offset, this.oldPos.y)
      }

      // 震动时间结束，恢复原始位置并停止震动
      if (curSecond > totalSecond) {
        this.isShaking = false
        this.node.setPosition(this.oldPos.x, this.oldPos.y)
      }
    }
  }
}