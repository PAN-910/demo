/**
 * @module StateMachine
 * @description 有限状态机（FSM）基类 - 游戏核心架构组件
 * 
 * 设计模式：有限状态机模式（Finite State Machine）
 * 作用：管理游戏实体的状态转换和动画播放
 * 
 * 状态机工作流程：
 * 1. 实体的 state 或 direction 属性改变 → 触发 setter
 * 2. setter 调用 fsm.setParams() 方法
 * 3. setParams 执行 run() 方法（由子类重写）
 * 4. run() 根据当前状态和参数决定新的 currentState
 * 5. currentState 的 setter 被触发
 *    - 如果是子状态机 → 继续执行子状态机的 run()
 *    - 如果是 State → 播放动画
 * 
 * 状态层级结构：
 * StateMachine (主状态机)
 *   ├── SubStateMachine (子状态机，如方向子状态机)
 *   │     └── State (具体状态，如向上/向下/向左/向右)
 *   └── State (独立状态)
 */

import { _decorator, Animation, Component, SpriteFrame } from 'cc'
import { FSM_PARAM_TYPE_ENUM } from '../Enum'
const { ccclass } = _decorator
import State from './State'
import SubStateMachine from './SubStateMachine'

// 参数值类型：布尔值（用于触发器）或数字（用于方向等）
type ParamsValueType = boolean | number

/**
 * 状态机参数接口
 */
export interface IParamsValue {
  type: FSM_PARAM_TYPE_ENUM  // 参数类型（触发器/数字）
  value: ParamsValueType     // 参数值
}

/**
 * 创建触发器类型参数的初始值
 * 触发器特点：触发后自动重置为 false
 */
export const getInitParamsTrigger = () => {
  return {
    type: FSM_PARAM_TYPE_ENUM.TRIGGER,
    value: false,
  }
}

/**
 * 创建数字类型参数的初始值
 * 用于方向、计数等需要具体数值的参数
 */
export const getInitParamsNumber = () => {
  return {
    type: FSM_PARAM_TYPE_ENUM.NUMBER,
    value: 0,
  }
}

/**
 * 有限状态机基类
 * @extends Component - Cocos Creator 组件基类
 */
@ccclass('StateMachine')
export default abstract class StateMachine extends Component {
  // 当前激活的状态
  private _currentState: State | SubStateMachine = null
  
  // 状态参数表：存储所有控制状态切换的参数
  params: Map<string, IParamsValue> = new Map()//Map 是一种键值对（key-value）数据结构，用于存储
  // 参数名称和对应的参数值对象
  
  // 状态机表：存储所有可用的子状态机或状态
  stateMachines: Map<string, SubStateMachine | State> = new Map()
  
  // 动画组件引用
  animationComponent: Animation
  
  // 资源加载等待列表：存储所有正在加载的精灵帧 Promise
  waitingList: Array<Promise<SpriteFrame[]>> = []

  /**
   * 获取参数值
   * @param paramName - 参数名称
   * @returns 参数值
   */
  getParams(paramName: string) {
    if (this.params.has(paramName)) {
      return this.params.get(paramName).value
    }
  }

  /**
   * 设置参数值并触发状态转换
   * @param paramName - 参数名称
   * @param value - 参数值
   */
  setParams(paramName: string, value: ParamsValueType) {
    if (this.params.has(paramName)) {
      this.params.get(paramName).value = value
      this.run()      // 执行状态转换逻辑
      this.resetTrigger()  // 重置所有触发器
    }
  }

  /**
   * 初始化状态机（由子类实现）
   * 子类需要在此方法中：
   * 1. 初始化动画组件
   * 2. 初始化所有参数
   * 3. 初始化所有子状态机
   * 4. 等待所有资源加载完成
   */
  abstract init(): void
  
  /**
   * 状态转换逻辑（由子类实现）
   * 根据当前状态和参数决定下一个状态
   */
  abstract run(): void

  /**
   * 重置所有触发器参数为 false
   * 触发器是一次性的，使用后需要重置
   */
  resetTrigger() {
    for (const [, value] of this.params) {
      if (value.type === FSM_PARAM_TYPE_ENUM.TRIGGER) {
        value.value = false
      }
    }
  }

  /**
   * 获取当前状态
   */
  get currentState() {
    return this._currentState
  }

  /**
   * 设置当前状态并执行状态的 run 方法
   * setter 的链式调用是状态机流转的关键
   */
  set currentState(newState) {//setter：当给 currentState 赋值时自动调用
    
    if (!newState) {// 检查 newState 是否为 null
    // 如果为 null，直接返回，不执行任何操作
      return
    }
    this._currentState = newState
    this._currentState.run()  // 触发下一个状态的执行
  }
}
