/**
 * @module DirectionSubStateMachine
 * @description 方向子状态机基类
 * 
 * 作用：
 * 1. 管理有方向属性的实体的方向状态
 * 2. 根据 DIRECTION 参数自动切换到对应方向的子状态
 * 
 * 应用对象：
 * - Player（玩家）
 * - WoodenSkeleton/IronSkeleton（骷髅敌人）
 * - Door（门）
 * - Smoke（烟雾效果）
 * 
 * 不适用的对象：
 * - Spikes（地刺）- 无方向
 * - Burst（地裂）- 无方向
 * 
 * 方向映射关系：
 * DIRECTION_ENUM.TOP(0)    → State(向上)
 * DIRECTION_ENUM.BOTTOM(1) → State(向下)
 * DIRECTION_ENUM.LEFT(2)   → State(向左)
 * DIRECTION_ENUM.RIGHT(3)  → State(向右)
 */

import SubStateMachine from './SubStateMachine';
import { DIRECTION_ORDER_ENUM, PARAMS_NAME_ENUM } from '../Enum';

/**
 * 方向子状态机抽象基类
 * 继承自 SubStateMachine，专门处理方向相关的状态切换
 */
export default abstract class DirectionSubStateMachine extends SubStateMachine {
  /**
   * 运行方法 - 根据方向参数切换子状态
   * 执行时机：当父状态机的 direction 参数改变时自动调用
   */
  run() {
    // 获取当前的方向参数值
    const { value: newDirection } = this.fsm.params.get(PARAMS_NAME_ENUM.DIRECTION);
    
    // 根据方向值切换到对应的子状态
    // DIRECTION_ORDER_ENUM 将方向枚举映射为数字索引（0-3）
    this.currentState = this.stateMachines.get(DIRECTION_ORDER_ENUM[newDirection as number]);
  }
}
