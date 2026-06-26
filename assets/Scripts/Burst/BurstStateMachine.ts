import { _decorator, Animation } from 'cc'
import State from '../../Base/State'
import StateMachine, { getInitParamsNumber, getInitParamsTrigger } from '../../Base/StateMachine'
import { PARAMS_NAME_ENUM } from '../../Enum'

const { ccclass } = _decorator

/**
 * 地裂动画资源的基础路径
 * 所有地裂动画都在 texture/burst 目录下
 */
const BASE_URL = 'texture/burst'

/**
 * @module BurstStateMachine
 * @description 地裂状态机 - 管理地裂陷阱的所有动画状态
 *
 * 职责：
 * 1. 管理地裂的三种状态：待机、攻击、死亡
 * 2. 根据参数触发器决定当前应该播放哪个动画
 * 3. 管理动画资源的加载和播放
 *
 * 状态分类：
 * - Idle（待机）：地裂隐藏状态，等待玩家踩到
 * - Attack（攻击）：地裂张开状态，准备闭合
 * - Death（死亡）：地裂闭合状态，已攻击过一次
 *
 * 与其他模块的关系：
 * - 继承 StateMachine，获得状态机的基础能力
 * - 被 BurstManager 在 init() 中创建并注册
 * - 使用 State 对象管理每个状态的动画
 *
 * 资源路径示例：
 * - 待机动画: texture/burst/idle
 * - 攻击动画: texture/burst/attack
 * - 死亡动画: texture/burst/death
 */
@ccclass('BurstStateMachine')
export class BurstStateMachine extends StateMachine {
  /**
   * init - 初始化地裂状态机
   *
   * 初始化流程：
   * 1. 添加 Animation 组件，用于播放动画
   * 2. 初始化参数映射表（params）
   * 3. 创建所有子状态机
   * 4. 设置动画完成事件监听
   * 5. 等待所有资源加载完成
   */
  async init() {
    // 1. 添加 Animation 组件到节点上
    this.animationComponent = this.node.addComponent(Animation)

    // 2. 初始化参数映射表
    // 为每个状态创建一个触发器参数
    this.initParams()

    // 3. 创建所有子状态机
    // 每个子状态机对应一个动画状态
    this.initStateMachines()

    // 4. 初始化动画完成事件监听
    // BurstStateMachine 不需要特殊的动画完成事件处理
    this.initAnimationEvent()

    // 5. 等待所有资源加载完成
    // waitingList 是一个 Promise 数组，等待所有动画资源加载完成
    await Promise.all(this.waitingList)
  }

  /**
   * initAnimationEvent - 初始化动画完成事件监听
   *
   * 说明：
   * BurstStateMachine 不需要处理动画完成事件
   * 地裂的动画切换完全由 BurstManager 的 onBurst 方法控制
   */
  initAnimationEvent() {}

  /**
   * initParams - 初始化参数映射表
   *
   * params 是什么？
   * params 是一个 Map，用于存储每个状态对应的"触发器"
   *
   * 初始化内容：
   * 为每个状态创建一个触发器参数
   * - IDLE: 待机触发器
   * - ATTACK: 攻击触发器
   * - DEATH: 死亡触发器
   * - DIRECTION: 方向参数（地裂不需要方向，但为了兼容性保留）
   */
  initParams() {
    // 创建待机触发器 - 当值为 true 时，切换到待机状态
    this.params.set(PARAMS_NAME_ENUM.IDLE, getInitParamsTrigger())

    // 创建攻击触发器 - 当值为 true 时，切换到攻击状态
    this.params.set(PARAMS_NAME_ENUM.ATTACK, getInitParamsTrigger())

    // 创建死亡触发器 - 当值为 true 时，切换到死亡状态
    this.params.set(PARAMS_NAME_ENUM.DEATH, getInitParamsTrigger())

    // 创建方向参数 - 地裂不需要方向，但保留此参数以兼容状态机框架
    this.params.set(PARAMS_NAME_ENUM.DIRECTION, getInitParamsNumber())
  }

  /**
   * initStateMachines - 创建所有子状态机
   *
   * 子状态机（SubStateMachine）是什么？
   * 每个子状态机负责一种动画状态的完整逻辑
   *
   * 初始化内容：
   * 创建三个 State 对象，每个 State 包含：
   * - fsm: 状态机引用
   * - path: 动画资源路径
   */
  initStateMachines() {
    // 创建待机状态 - 播放 idle 动画
    this.stateMachines.set(PARAMS_NAME_ENUM.IDLE, new State(this, `${BASE_URL}/idle`))

    // 创建攻击状态 - 播放 attack 动画
    this.stateMachines.set(PARAMS_NAME_ENUM.ATTACK, new State(this, `${BASE_URL}/attack`))

    // 创建死亡状态 - 播放 death 动画
    this.stateMachines.set(PARAMS_NAME_ENUM.DEATH, new State(this, `${BASE_URL}/death`))
  }

  /**
   * run - 执行状态切换
   *
   * 这是状态机的核心方法，每帧都会被调用
   *
   * 状态优先级（从高到低）：
   * 1. DEATH > ATTACK > IDLE
   *
   * 状态转换规则：
   *  [来源状态]          [可转换的目标状态]
   *  ─────────────────────────────────────────
   *  Idle          → Attack / Death
   *  Attack        → Death
   *  Death         → (不转换，保持死亡)
   *
   * 逻辑说明：
   * - 检查当前状态是否在合法状态列表中（IDLE、ATTACK、DEATH）
   * - 如果是，则检查所有触发器，按优先级决定下一个状态
   * - 如果不是（异常情况），强制回到 IDLE
   */
  run() {
    switch (this.currentState) {
      // 检查当前状态是否是合法状态之一
      case this.stateMachines.get(PARAMS_NAME_ENUM.IDLE):
      case this.stateMachines.get(PARAMS_NAME_ENUM.ATTACK):
      case this.stateMachines.get(PARAMS_NAME_ENUM.DEATH):

        // 按优先级检查触发器
        if (this.params.get(PARAMS_NAME_ENUM.DEATH).value) {
          // 死亡触发器为 true，切换到死亡状态
          this.currentState = this.stateMachines.get(PARAMS_NAME_ENUM.DEATH)

        } else if (this.params.get(PARAMS_NAME_ENUM.ATTACK).value) {
          // 攻击触发器为 true，切换到攻击状态
          this.currentState = this.stateMachines.get(PARAMS_NAME_ENUM.ATTACK)

        } else if (this.params.get(PARAMS_NAME_ENUM.IDLE).value) {
          // 待机触发器为 true，切换到待机状态
          this.currentState = this.stateMachines.get(PARAMS_NAME_ENUM.IDLE)

        } else {
          // 所有触发器都为 false，保持当前状态
          this.currentState = this.currentState
        }
        break

      // 当前状态异常，强制回到待机
      default:
        this.currentState = this.stateMachines.get(PARAMS_NAME_ENUM.IDLE)
        break
    }
  }
}