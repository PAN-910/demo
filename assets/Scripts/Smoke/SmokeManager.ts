/**
 * @module SmokeManager
 * @description 烟雾管理器 - 玩家攻击时的烟雾特效
 *
 * 职责：
 * 1. 继承 EntityManager 基类
 * 2. 管理烟雾的显示（待机/死亡状态）
 * 3. 跟随玩家位置
 *
 * 使用方式：
 * 玩家攻击时通过 EventManager.emit(EVENT_ENUM.SHOW_SMOKE, x, y, direction) 创建
 */

import { _decorator } from 'cc'
import { IEntity } from '../../Levels'
import { SmokeStateMachine } from './SmokeStateMachine'
import { EntityManager } from 'db://assets/Base/EntityManager'
const { ccclass } = _decorator

/**
 * 烟雾管理器
 * 继承自 EntityManager
 * 用于玩家攻击敌人时显示的烟雾效果
 */
@ccclass('SmokeManager')
export class SmokeManager extends EntityManager {
  /**
   * init - 初始化烟雾
   * @param params - 实体参数（位置、方向、状态等）
   *
   * 流程：
   * 1. 添加状态机组件
   * 2. 初始化状态机
   * 3. 调用基类初始化
   */
  async init(params: IEntity) {
    this.fsm = this.addComponent(SmokeStateMachine)  // 添加状态机
    await this.fsm.init()  // 初始化状态机
    super.init(params)  // 调用基类初始化
  }
}