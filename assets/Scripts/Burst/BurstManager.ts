import { UITransform, _decorator } from 'cc'
import { ENTITY_STATE_ENUM, EVENT_ENUM, SHAKE_TYPE_ENUM } from '../../Enum'
import EventManager from '../../Runtime/EventManager'
import { IEntity } from '../../Levels'
import DataManager from '../../Runtime/DataManager'
import { EntityManager } from '../../Base/EntityManager'
import { TILE_HEIGHT, TILE_WIDTH } from '../Tile/TileManager'
import { BurstStateMachine } from './BurstStateMachine'

const { ccclass } = _decorator

/**
 * @module BurstManager
 * @description 地裂管理器 - 管理地裂陷阱的行为
 *
 * 职责：
 * 1. 管理地裂陷阱的位置和状态
 * 2. 当玩家移动到地裂位置时，触发陷阱攻击
 * 3. 攻击后播放震动效果，如果玩家在地裂上则直接杀死
 *
 * 陷阱机制：
 * - 地裂是一个隐藏的陷阱，玩家移动到上面时会触发
 * - 第一次触发：播放攻击动画（地裂张开）
 * - 第二次触发（如果玩家还在上面）：地裂闭合，玩家死亡（空中死亡）
 *
 * 与其他模块的关系：
 * - 继承 EntityManager，获得状态机、位置管理等基础能力
 * - 订阅 PLAYER_MOVE_END 事件，检测玩家是否踩到地裂
 * - 使用 DataManager 获取玩家位置
 * - 使用 BurstStateMachine 管理地裂的动画（待机、攻击、死亡）
 */
@ccclass('BurstManager')
export class BurstManager extends EntityManager {
  /**
   * init - 初始化地裂
   * @param params - 地裂的初始配置（位置、方向、状态等）
   *
   * 初始化流程：
   * 1. 添加并初始化地裂状态机（用于播放动画）
   * 2. 调用父类 init 初始化基础属性
   * 3. 设置节点大小（一个瓦片的大小）
   * 4. 订阅玩家移动结束事件
   */
  async init(params: IEntity) {
    // 1. 添加地裂状态机组件并初始化
    this.fsm = this.addComponent(BurstStateMachine)
    await this.fsm.init()

    // 2. 调用父类 init，初始化位置、方向、状态等基础属性
    super.init(params)

    // 3. 获取 UITransform 组件并设置内容大小
    // UITransform 是 Cocos 的 UI 变换组件，用于控制 UI 元素的大小和位置
    this.transform = this.getComponent(UITransform)
    this.transform.setContentSize(TILE_WIDTH, TILE_HEIGHT)  // 设置为瓦片大小

    // 4. 订阅玩家移动结束事件
    // 每次玩家移动完一格后，都会触发此事件
    EventManager.Instance.on(EVENT_ENUM.PLAYER_MOVE_END, this.onBurst, this)
  }

  /**
   * onDestroy - 销毁地裂时清理
   *
   * 清理内容：
   * 1. 调用父类 onDestroy 清理基础资源
   * 2. 取消订阅玩家移动结束事件（避免内存泄漏）
   */
  onDestroy() {
    // 调用父类 onDestroy，清理基础资源
    super.onDestroy()

    // 取消订阅事件，防止地裂被销毁后还在接收事件
    EventManager.Instance.off(EVENT_ENUM.PLAYER_MOVE_END, this.onBurst)
  }

  /**
   * update - 每帧更新地裂的位置
   *
   * 作用：
   * 将逻辑坐标（x, y）转换为屏幕坐标（像素位置）
   * x * TILE_WIDTH: 水平位置 = 列索引 × 瓦片宽度
   * -y * TILE_HEIGHT: 垂直位置 = -行索引 × 瓦片高度（负号因为 Cocos Y 轴向下为正）
   */
  update() {
    this.node.setPosition(this.x * TILE_WIDTH, -this.y * TILE_HEIGHT)
  }

  /**
   * onBurst - 地裂陷阱触发逻辑
   *
   * 触发时机：每次玩家移动结束后调用
   *
   * 逻辑流程：
   * 1. 检查地裂是否已死亡（如果已死亡，不再处理）
   * 2. 获取玩家当前位置
   * 3. 判断玩家是否在地裂位置上
   * 4. 根据当前状态决定下一步动作
   */
  onBurst() {
    // 第1步：检查地裂是否已死亡
    // 如果地裂已经死亡，不再处理任何逻辑
    if (this.state === ENTITY_STATE_ENUM.DEATH) {
      return
    }

    // 第2步：获取玩家当前位置
    // DataManager.Instance.player 包含玩家的 targetX 和 targetY（目标位置）
    const { targetX: playerX, targetY: playerY } = DataManager.Instance.player

    // 第3步：判断玩家是否在地裂位置上
    // 条件：玩家坐标 == 地裂坐标 且 地裂当前是待机状态
    if (this.x === playerX && this.y === playerY && this.state === ENTITY_STATE_ENUM.IDLE) {
      // 玩家踩到地裂上，地裂开始攻击
      this.state = ENTITY_STATE_ENUM.ATTACK

    } else if (this.state === ENTITY_STATE_ENUM.ATTACK) {
      // 地裂正在攻击状态（张开状态），玩家还在上面
      // 地裂闭合，玩家死亡
      this.state = ENTITY_STATE_ENUM.DEATH

      // 播放屏幕震动效果（向下震动）
      EventManager.Instance.emit(EVENT_ENUM.SCREEN_SHAKE, SHAKE_TYPE_ENUM.BOTTOM)

      // 第4步：检查玩家是否还在地裂上
      // 如果玩家还在地裂上，直接杀死玩家（空中死亡）
      if (this.x === playerX && this.y === playerY) {
        // 发出攻击玩家事件，设置玩家为空中死亡状态
        EventManager.Instance.emit(EVENT_ENUM.ATTACK_PLAYER, ENTITY_STATE_ENUM.AIRDEATH)
      }
    }
  }
}