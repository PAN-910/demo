/**
 * @module SpikesManager
 * @description 尖刺陷阱管理器 - 管理地图上的尖刺陷阱
 *
 * 职责：
 * 1. 初始化尖刺（设置位置、类型、总触发次数）
 * 2. 监听玩家移动结束事件
 * 3. 每次玩家移动结束，尖刺计数 +1
 * 4. 当计数达到最大值时，触发攻击（玩家死亡）
 *
 * 尖刺类型：
 * - SPIKES_ONE: 单尖刺（最大触发 2 次）
 * - SPIKES_TWO: 双尖刺（最大触发 3 次）
 * - SPIKES_THREE: 三尖刺（最大触发 4 次）
 * - SPIKES_FOUR: 四尖刺（最大触发 5 次）
 *
 * 游戏机制：
 * - 玩家每移动一次，尖刺计数 +1
 * - 计数达到最大值时，如果玩家在尖刺位置，玩家死亡
 * - 计数归零重新开始
 */

import { Component, Sprite, UITransform, _decorator } from 'cc'
import StateMachine from '../../Base/StateMachine'
import {
  ENTITY_STATE_ENUM,
  ENTITY_TYPE_ENUM,
  EVENT_ENUM,
  PARAMS_NAME_ENUM,
  SPIKES_TYPE_MAP_TOTAL_COUNT_ENUM,
} from '../../Enum'
import { ISpikes } from '../../Levels'
import DataManager from '../../Runtime/DataManager'
import EventManager from '../../Runtime/EventManager'
import { randomByLength } from '../../Utils'
import { TILE_HEIGHT, TILE_WIDTH } from '../TIle/TileManager'
import { SpikesStateMachine } from './SpikesStateMachine'

const { ccclass } = _decorator

/**
 * 尖刺陷阱管理器
 * 每个尖刺格子都有一个独立的 SpikesManager 实例
 */
@ccclass('SpikesManager')
export default class SpikesManager extends Component {
  id: string = randomByLength(12)  // 尖刺唯一标识符
  _totalCount: number  // 最大触发次数
  _count = 0  // 当前触发次数
  x: number  // X 坐标（网格）
  y: number  // Y 坐标（网格）
  type: ENTITY_TYPE_ENUM  // 尖刺类型
  fsm: StateMachine  // 状态机

  /**
   * count - 当前触发次数的 getter
   * 获取当前计数
   */
  get count() {
    return this._count
  }

  /**
   * count - 当前触发次数的 setter
   * 设置计数时同步更新状态机参数
   * @param newCount - 新的计数值
   */
  set count(newCount) {
    this._count = newCount
    this.fsm.setParams(PARAMS_NAME_ENUM.SPIKES_CUR_COUNT, newCount)  // 同步状态机
  }

  /**
   * totalCount - 最大触发次数的 getter
   */
  get totalCount() {
    return this._totalCount
  }

  /**
   * totalCount - 最大触发次数的 setter
   * 设置总次数时同步更新状态机参数
   * @param newCount - 新的总次数值
   */
  set totalCount(newCount) {
    this._totalCount = newCount
    this.fsm.setParams(PARAMS_NAME_ENUM.SPIKES_TOTAL_COUNT, newCount)  // 同步状态机
  }

  /**
   * init - 初始化尖刺陷阱
   * @param params - 尖刺配置参数
   *
   * 流程：
   * 1. 设置贴图尺寸（占 4x4 格子大小）
   * 2. 添加并初始化状态机
   * 3. 设置位置和类型
   * 4. 根据类型设置总触发次数
   * 5. 注册玩家移动结束事件监听
   */
  async init(params: ISpikes) {
    const sprite = this.node.addComponent(Sprite)  // 添加精灵组件
    sprite.sizeMode = Sprite.SizeMode.CUSTOM  // 自定义尺寸
    const transform = this.getComponent(UITransform)  // 获取变换组件
    transform.setContentSize(TILE_WIDTH * 4, TILE_HEIGHT * 4)  // 设置 4x4 格子大小

    this.fsm = this.node.addComponent(SpikesStateMachine)  // 添加状态机
    await this.fsm.init()  // 初始化状态机
    
    this.x = params.x  // X 坐标
    this.y = params.y  // Y 坐标
    const type = params.type  // 尖刺类型
    
    // 根据类型设置最大触发次数
    this.totalCount =
      SPIKES_TYPE_MAP_TOTAL_COUNT_ENUM[type as 'SPIKES_ONE' | 'SPIKES_TWO' | 'SPIKES_THREE' | 'SPIKES_FOUR']
    this.count = params.count  // 当前计数

    // 注册玩家移动结束事件（每次玩家移动结束，尖刺计数 +1）
    EventManager.Instance.on(EVENT_ENUM.PLAYER_MOVE_END, this.onLoop, this)
  }

  /**
   * onDestroy - 组件销毁时调用
   * 注销事件监听，避免内存泄漏
   */
  onDestroy() {
    EventManager.Instance.off(EVENT_ENUM.PLAYER_MOVE_END, this.onLoop)
  }

  /**
   * update - 每帧更新
   * 将网格坐标转换为屏幕实际位置
   *
   * 坐标转换公式：
   * X: x * TILE_WIDTH - TILE_WIDTH * 1.5
   * Y: -y * TILE_HEIGHT + TILE_HEIGHT * 1.5
   */
  update() {
    this.node.setPosition(this.x * TILE_WIDTH - TILE_WIDTH * 1.5, -this.y * TILE_HEIGHT + TILE_HEIGHT * 1.5)
  }

  /**
   * onLoop - 玩家移动结束时的回调
   * 尖刺计数 +1
   *
   * 逻辑：
   * - 如果当前计数已达到最大值，重新从 1 开始
   * - 否则计数 +1
   * - 然后检查是否需要攻击玩家
   */
  onLoop() {
    // 达到最大值会在动画回调置 0
    // 当最大值时还没归零但人又触发移动，就让他变成 1
    if (this.count == this.totalCount) {
      this.count = 1  // 重新从 1 开始
    } else {
      this.count++  // 计数 +1
    }
    this.onAttack()  // 检查是否攻击玩家
  }

  /**
   * backZero - 计数归零
   * 在动画回调中调用，表示一个周期结束
   */
  backZero() {
    this.count = 0
  }

  /**
   * onAttack - 检查是否攻击玩家
   * 条件：
   * 1. 玩家坐标等于尖刺坐标
   * 2. 当前计数等于最大计数（尖刺完全触发）
   *
   * 如果攻击成功，触发玩家死亡事件
   */
  onAttack() {
    const { x: playerX, y: playerY } = DataManager.Instance.player
    // 玩家在尖刺位置 且 计数达到最大值
    if (playerX === this.x && playerY === this.y && this.count === this.totalCount) {
      EventManager.Instance.emit(EVENT_ENUM.ATTACK_PLAYER, ENTITY_STATE_ENUM.DEATH)  // 触发玩家死亡
    }
  }
}