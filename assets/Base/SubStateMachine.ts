/**
 * @module SubStateMachine
 * @description 子有限状态机基类
 * 
 * 设计目的：
 * 1. 将复杂的状态机分解为多个层次，提高代码可维护性
 * 2. 将同类型但不同细节的状态封装在一起
 * 
 * 典型应用场景：
 * - 角色的 idle 状态有 4 个方向（上/下/左/右）
 * - 主状态机管理大状态（idle/attack/death）
 * - 子状态机管理每个大状态下的方向细分
 * 
 * 层级结构示例：
 * PlayerStateMachine (主状态机)
 *   └── IdleSubStateMachine (子状态机)
 *         ├── State(上)
 *         ├── State(下)
 *         ├── State(左)
 *         └── State(右)
 */

import State from './State'
import StateMachine from './StateMachine'

/**
 * 子有限状态机基类
 */
export default abstract class SubStateMachine {//abstract class 抽象类只能被继承不能实例化
// ，例如// ❌ 报错！抽象类不能 实例化例如const sm = new SubStateMachine(xxx)
//可以包含抽象方法（只有声明，没有实现）代码里的：abstract run(): void 
// 意思：所有继承我的子类，必须实现 run () 方法！不实现就报错。

  // 当前激活的子状态
  private _currentState: State = null
  
  // 子状态表：存储所有可用的子状态
  stateMachines: Map<string, State> = new Map()

  /**
   * 构造函数
   * @param fsm - 父状态机引用
   */
  constructor(public fsm: StateMachine) {}

  /**
   * 获取当前子状态
   */
  get currentState() {
    return this._currentState
  }

  /**
   * 设置当前子状态并执行
   * 链式调用：父状态机 → 子状态机 → State
   */
  set currentState(newState) {
    if (!newState) {
      return
    }
    this._currentState = newState
    this._currentState.run()  // 执行状态（播放动画）
  }

  /**
   * 子状态机运行逻辑（由子类实现）
   * 根据参数决定切换到哪个子状态
   */
  abstract run(): void
}
