import { _decorator } from 'cc'
import { IEntity } from '../../Levels'
import { EnemyManager } from '../../Base/EnemyManager'
import { IronSkeletonStateMachine } from './IronSkeletonStateMachine'

const { ccclass } = _decorator

/**
 * @module IronSkeletonManager
 * @description 铁骷髅管理器 - 管理铁骷髅敌人的行为
 *
 * 职责：
 * 1. 管理铁骷髅的位置和状态
 * 2. 继承 EnemyManager，获得敌人共有的 AI 行为能力
 *
 * 铁骷髅的特点：
 * - 是一种敌人类型（与 WoodenSkeleton 木骷髅相对）
 * - 使用铁骷髅特有的动画资源
 * - 拥有自己的状态机管理动画
 *
 * 与其他模块的关系：
 * - 继承 EnemyManager，获得敌人的基础能力（AI、攻击等）
 * - 使用 IronSkeletonStateMachine 管理动画
 *
 * 注意事项：
 * - 此类代码非常简洁，因为大部分逻辑都在父类 EnemyManager 中实现
 * - 只需要初始化自己的状态机即可
 */
@ccclass('IronSkeletonManager')
export class IronSkeletonManager extends EnemyManager {
  /**
   * init - 初始化铁骷髅
   * @param params - 铁骷髅的初始配置（位置、方向、状态等）
   *
   * 初始化流程：
   * 1. 添加并初始化铁骷髅状态机（用于播放动画）
   * 2. 调用父类 init 初始化基础属性（位置、方向、AI 等）
   */
  async init(params: IEntity) {
    // 1. 添加铁骷髅状态机组件并初始化
    this.fsm = this.addComponent(IronSkeletonStateMachine)
    await this.fsm.init()

    // 2. 调用父类 init，初始化位置、方向、状态、AI 行为等
    super.init(params)
  }
}