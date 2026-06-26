import { _decorator, Animation } from 'cc'
import StateMachine, { getInitParamsNumber, getInitParamsTrigger } from '../../Base/StateMachine'
import { PARAMS_NAME_ENUM } from '../../Enum'
import DeathSubStateMachine from './DeathSubStateMachine'
import IdleSubStateMachine from './IdleSubStateMachine'

const { ccclass } = _decorator

/**
 * @module DoorStateMachine
 * @description 门状态机 - 管理门的所有动画状态
 *
 * 职责：
 * 1. 管理门的两种状态：待机（关闭）、死亡（打开）
 * 2. 根据参数触发器决定当前应该播放哪个动画
 * 3. 管理动画资源的加载和播放
 *
 * 状态分类：
 * - Idle（待机）：门关闭状态，阻挡玩家通过
 * - Death（死亡）：门打开状态，玩家可以通过
 *
 * 与其他模块的关系：
 * - 继承 StateMachine，获得状态机的基础能力
 * - 被 DoorManager 在 init() 中创建并注册
 * - 使用 DirectionSubStateMachine 管理不同方向的动画
 */
@ccclass('DoorStateMachine')
export class DoorStateMachine extends StateMachine {
  /**
   * init - 初始化门状态机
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
    this.initParams()

    // 3. 创建所有子状态机
    this.initStateMachines()

    // 4. 初始化动画完成事件监听
    // DoorStateMachine 不需要特殊的动画完成事件处理
    this.initAnimationEvent()

    // 5. 等待所有资源加载完成
    await Promise.all(this.waitingList)
  }

  /**
   * initAnimationEvent - 初始化动画完成事件监听
   *
   * 说明：
   * DoorStateMachine 不需要处理动画完成事件
   * 门的动画切换完全由 DoorManager 的 onOpen 方法控制
   */
  initAnimationEvent() {}

  /**
   * initParams - 初始化参数映射表
   *
   * 初始化内容：
   * 为每个状态创建一个触发器参数
   * - IDLE: 待机触发器（门关闭）
   * - DEATH: 死亡触发器（门打开）
   * - DIRECTION: 方向参数（用于选择不同方向的动画）
   */
  initParams() {
    // 创建待机触发器 - 当值为 true 时，切换到待机状态（门关闭）
    this.params.set(PARAMS_NAME_ENUM.IDLE, getInitParamsTrigger())

    // 创建死亡触发器 - 当值为 true 时，切换到死亡状态（门打开）
    this.params.set(PARAMS_NAME_ENUM.DEATH, getInitParamsTrigger())

    // 创建方向参数 - 用于选择不同方向的门动画
    this.params.set(PARAMS_NAME_ENUM.DIRECTION, getInitParamsNumber())
  }

  /**
   * initStateMachines - 创建所有子状态机
   *
   * 初始化内容：
   * 创建两个子状态机，分别对应门的两种状态
   */
  initStateMachines() {
    // 创建待机状态 - 对应门关闭时的动画
    this.stateMachines.set(PARAMS_NAME_ENUM.IDLE, new IdleSubStateMachine(this))

    // 创建死亡状态 - 对应门打开时的动画
    this.stateMachines.set(PARAMS_NAME_ENUM.DEATH, new DeathSubStateMachine(this))
  }

  /**
   * run - 执行状态切换
   *
   * 这是状态机的核心方法，每帧都会被调用
   *
   * 状态优先级（从高到低）：
   * 1. DEATH > IDLE
   *
   * 状态转换规则：
   *  [来源状态]          [可转换的目标状态]
   *  ─────────────────────────────────────────
   *  Idle          → Death
   *  Death         → (不转换，保持打开)
   */
  run() {
    switch (this.currentState) {
      // 检查当前状态是否是合法状态之一
      case this.stateMachines.get(PARAMS_NAME_ENUM.IDLE):
      case this.stateMachines.get(PARAMS_NAME_ENUM.DEATH):

        // 按优先级检查触发器
        if (this.params.get(PARAMS_NAME_ENUM.DEATH).value) {
          // 死亡触发器为 true，切换到死亡状态（门打开）
          this.currentState = this.stateMachines.get(PARAMS_NAME_ENUM.DEATH)

        } else if (this.params.get(PARAMS_NAME_ENUM.IDLE).value) {
          // 待机触发器为 true，切换到待机状态（门关闭）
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