import { _decorator } from 'cc'
import { ENTITY_STATE_ENUM, EVENT_ENUM } from '../../Enum'
import EventManager from '../../Runtime/EventManager'
import { IEntity } from '../../Levels'
import { DoorStateMachine } from './DoorStateMachine'
import DataManager from '../../Runtime/DataManager'
import { EntityManager } from '../../Base/EntityManager'

const { ccclass } = _decorator

/**
 * @module DoorManager
 * @description 门管理器 - 管理门的行为
 *
 * 职责：
 * 1. 管理门的位置和状态
 * 2. 当所有敌人被消灭后，打开门
 * 3. 播放门打开/关闭的动画
 *
 * 门的机制：
 * - 门初始状态是关闭的，阻挡玩家通过
 * - 当所有敌人都被消灭（死亡）时，门打开
 * - 门打开后玩家可以通过
 *
 * 与其他模块的关系：
 * - 继承 EntityManager，获得状态机、位置管理等基础能力
 * - 订阅 DOOR_OPEN 事件，检测是否可以开门
 * - 使用 DataManager 获取所有敌人的状态
 * - 使用 DoorStateMachine 管理门的动画（待机、死亡）
 */
@ccclass('DoorManager')
export class DoorManager extends EntityManager {
  /**
   * init - 初始化门
   * @param params - 门的初始配置（位置、方向、状态等）
   *
   * 初始化流程：
   * 1. 添加并初始化门状态机（用于播放动画）
   * 2. 调用父类 init 初始化基础属性
   * 3. 订阅门打开事件
   */
  async init(params: IEntity) {
    // 1. 添加门状态机组件并初始化
    this.fsm = this.addComponent(DoorStateMachine)
    await this.fsm.init()

    // 2. 调用父类 init，初始化位置、方向、状态等基础属性
    super.init(params)

    // 3. 订阅门打开事件
    // 当玩家攻击或某些条件满足时会触发此事件
    EventManager.Instance.on(EVENT_ENUM.DOOR_OPEN, this.onOpen, this)
  }

  /**
   * onDestroy - 销毁门时清理
   *
   * 清理内容：
   * 1. 调用父类 onDestroy 清理基础资源
   * 2. 取消订阅门打开事件（避免内存泄漏）
   */
  onDestroy() {
    // 调用父类 onDestroy，清理基础资源
    super.onDestroy()

    // 取消订阅事件，防止门被销毁后还在接收事件
    EventManager.Instance.off(EVENT_ENUM.DOOR_OPEN, this.onOpen)
  }

  /**
   * onOpen - 门打开逻辑
   *
   * 触发时机：当收到 DOOR_OPEN 事件时调用
   *
   * 逻辑流程：
   * 1. 检查所有敌人是否都已死亡
   * 2. 如果所有敌人都死了且门还没开过，则打开门
   */
  onOpen() {
    // 第1步：检查所有敌人是否都已死亡
    // DataManager.Instance.enemies 是一个数组，包含所有敌人管理器
    // every() 方法检查数组中的每个元素是否都满足条件
    // 条件：每个敌人的 state 都必须是 DEATH（死亡状态）
    const allEnemiesDead = DataManager.Instance.enemies.every(
      (enemy: EntityManager) => enemy.state === ENTITY_STATE_ENUM.DEATH,
    )

    // 第2步：如果所有敌人都死了 且 门还没有打开过
    if (
      allEnemiesDead &&                          // 所有敌人已死
      this.state !== ENTITY_STATE_ENUM.DEATH     // 门还没有打开过
    ) {
      // 设置门为死亡状态（在门的逻辑中，DEATH 表示"打开"）
      this.state = ENTITY_STATE_ENUM.DEATH
    }
  }
}