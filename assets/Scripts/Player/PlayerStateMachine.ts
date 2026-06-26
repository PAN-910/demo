import { _decorator, Animation } from 'cc'
import StateMachine, { getInitParamsNumber, getInitParamsTrigger } from '../../Base/StateMachine'
import { ENTITY_STATE_ENUM, PARAMS_NAME_ENUM } from '../../Enum'
import IdleSubStateMachine from './IdleSubStateMachine'
import AttackSubStateMachine from './AttackSubStateMachine'
import { EntityManager } from '../../Base/EntityManager'
import TurnRightSubStateMachine from './TurnRightSubStateMachine'
import TurnLeftSubStateMachine from './TurnLeftSubStateMachine'
import DeathSubStateMachine from './DeathSubStateMachine'
import AirDeathSubStateMachine from './AirDeathSubStateMachine'
import BlockFrontSubStateMachine from './BlockFrontSubStateMachine'
import BlockRightSubStateMachine from './BlockRightSubStateMachine'
import BlockTurnLeftSubStateMachine from './BlockTurnLeftSubStateMachine'
import BlockBackSubStateMachine from './BlockBackSubStateMachine'
import BlockTurnRightSubStateMachine from './BlockTurnRightSubStateMachine'
import BlockLeftSubStateMachine from './BlockLeftSubStateMachine'

const { ccclass, property } = _decorator

/**
 * @module PlayerStateMachine
 * @description 玩家状态机 - 管理玩家所有动画状态的切换
 *
 * 职责：
 * 1. 管理玩家可用的所有动画状态（待机、攻击、转身、阻挡、死亡等）
 * 2. 根据外部指令（params）决定当前应该播放哪个动画
 * 3. 处理动画播放完成后的状态回归
 *
 * 状态分类：
 * - 待机类：Idle（原地待机）
 * - 动作类：Attack（攻击）、TurnLeft/TurnRight（转身）
 * - 阻挡类：BlockFront/BlockBack/BlockLeft/BlockRight（被阻挡时的表情）
 * - 阻挡转身类：BlockTurnLeft/BlockTurnRight（转身时被阻挡）
 * - 死亡类：Death（正常死亡）、AirDeath（空中死亡/被刺死）
 *
 * 与其他模块的关系：
 * - 继承自 StateMachine，获得状态机的基础能力
 * - 持有多个子状态机（SubStateMachine），每个负责一种动画
 * - PlayerManager 调用 setValue 来触发状态切换
 */
@ccclass('PlayerStateMachine')//ccclass将PlayerStateMachine注册为组件
export class PlayerStateMachine extends StateMachine {

  /**
   * init - 初始化玩家状态机
   *
   * 初始化流程：
   * 1. 添加 Animation 组件，用于播放动画
   * 2. 初始化参数映射表（params）
   * 3. 创建所有子状态机
   * 4. 设置动画完成事件监听
   * 5. 等待所有资源加载完成
   */
  async init() {
    this.animationComponent = this.node.addComponent(Animation)
    this.initParams()
    this.initStateMachines()
    this.initAnimationEvent()
    await Promise.all(this.waitingList)
  }

  /**
   * initAnimationEvent - 初始化动画完成事件监听
   *
   * 动画完成事件处理：
   * 当动画播放完毕后，有些动画需要自动回归到 IDLE 状态
   *
   * 白名单机制：
   * 只有 'block'、'turn'、'attack' 开头的动画需要自动回归 IDLE
   * - block 系列：阻挡表情动画，播放完就回到待机
   * - turn 系列：转身动画，播放完就回到待机
   * - attack 系列：攻击动画，播放完就回到待机
   *
   * 不需要自动回归的动画：
   * - idle：本身就是待机循环，不需要回归
   * - death/airdeath：死亡动画播放完保持在死亡状态
   */
  initAnimationEvent() {
    this.animationComponent.on(Animation.EventType.FINISHED, () => {
      const whiteList = ['block', 'turn', 'attack']
      const name = this.animationComponent.defaultClip.name
      if (whiteList.some(v => name.includes(v))) {
        this.node.getComponent(EntityManager).state = ENTITY_STATE_ENUM.IDLE
      }
    })
  }

  /**
   * initParams - 初始化参数映射表
   *
   * params 是什么？
   * params 是一个 Map，用于存储每个状态对应的"触发器"
   *
   * 触发器类型：
   * - Trigger（触发器）：用于一次性动作，如 attack、turnleft
   *   当设置为 true 时，状态机会切换到对应状态，播放完动画后自动回归 IDLE
   * - Number（数字）：用于方向，因为方向有多个值（LEFT/RIGHT/TOP/BOTTOM）
   *
   * 初始化内容：
   * 每个 PARAMS_NAME_ENUM 都对应一个触发器
   * 这些名称与 PlayerManager 中设置的值保持一致
   */
  initParams() {
    this.params.set(PARAMS_NAME_ENUM.IDLE, getInitParamsTrigger())
    this.params.set(PARAMS_NAME_ENUM.ATTACK, getInitParamsTrigger())
    this.params.set(PARAMS_NAME_ENUM.TURNLEFT, getInitParamsTrigger())
    this.params.set(PARAMS_NAME_ENUM.TURNRIGHT, getInitParamsTrigger())
    this.params.set(PARAMS_NAME_ENUM.BLOCKFRONT, getInitParamsTrigger())
    this.params.set(PARAMS_NAME_ENUM.BLOCKBACK, getInitParamsTrigger())
    this.params.set(PARAMS_NAME_ENUM.BLOCKLEFT, getInitParamsTrigger())
    this.params.set(PARAMS_NAME_ENUM.BLOCKRIGHT, getInitParamsTrigger())
    this.params.set(PARAMS_NAME_ENUM.BLOCKTURNLEFT, getInitParamsTrigger())
    this.params.set(PARAMS_NAME_ENUM.BLOCKTURNRIGHT, getInitParamsTrigger())
    this.params.set(PARAMS_NAME_ENUM.DEATH, getInitParamsTrigger())
    this.params.set(PARAMS_NAME_ENUM.AIRDEATH, getInitParamsTrigger())
    this.params.set(PARAMS_NAME_ENUM.DIRECTION, getInitParamsNumber())
  }

  /**
   * initStateMachines - 创建所有子状态机
   *
   * 子状态机（SubStateMachine）是什么？
   * 每个子状态机负责一种动画状态的完整逻辑
   *
   * 例如 AttackSubStateMachine：
   * - 负责 Attack 状态的所有逻辑
   * - 包含该状态对应的动画资源路径
   * - 当状态进入/退出时可以执行特定逻辑
   *
   * 为什么需要这么多子状态机？
   * 因为玩家的状态很多，每个状态都有自己独特的：
   * - 动画资源
   * - 进入/退出逻辑
   * - 可转换的目标状态
   */
  initStateMachines() {
    this.stateMachines.set(PARAMS_NAME_ENUM.IDLE, new IdleSubStateMachine(this))
    this.stateMachines.set(PARAMS_NAME_ENUM.TURNLEFT, new TurnLeftSubStateMachine(this))
    this.stateMachines.set(PARAMS_NAME_ENUM.TURNRIGHT, new TurnRightSubStateMachine(this))
    this.stateMachines.set(PARAMS_NAME_ENUM.BLOCKFRONT, new BlockFrontSubStateMachine(this))
    this.stateMachines.set(PARAMS_NAME_ENUM.BLOCKBACK, new BlockBackSubStateMachine(this))
    this.stateMachines.set(PARAMS_NAME_ENUM.BLOCKLEFT, new BlockLeftSubStateMachine(this))
    this.stateMachines.set(PARAMS_NAME_ENUM.BLOCKRIGHT, new BlockRightSubStateMachine(this))
    this.stateMachines.set(PARAMS_NAME_ENUM.BLOCKTURNLEFT, new BlockTurnLeftSubStateMachine(this))
    this.stateMachines.set(PARAMS_NAME_ENUM.BLOCKTURNRIGHT, new BlockTurnRightSubStateMachine(this))
    this.stateMachines.set(PARAMS_NAME_ENUM.ATTACK, new AttackSubStateMachine(this))
    this.stateMachines.set(PARAMS_NAME_ENUM.DEATH, new DeathSubStateMachine(this))
    this.stateMachines.set(PARAMS_NAME_ENUM.AIRDEATH, new AirDeathSubStateMachine(this))
  }

  /**
   * run - 执行状态切换
   *
   * 这是状态机的核心方法，每帧都会被调用
   *
   * 状态优先级（从高到低）：
   * 1. DEATH > AIRDEATH > TURNLEFT > TURNRIGHT > BLOCK* > ATTACK > IDLE
   *
   * 为什么需要优先级？
   * 因为可能同时有多个触发器被设置为 true
   * 例如：玩家同时按下"攻击"和"向左转"，需要确定先执行哪个
   *
   * 优先级设计理由：
   * - 死亡状态最高：死了就不能动
   * - 转身其次：转身时不能攻击或移动
   * - 阻挡再次：被阻挡时播放表情
   * - 攻击其次：攻击是主动动作
   * - 待机最低：默认状态
   *
   * 状态转换规则：
   *
   *  [来源状态]          [可转换的目标状态]
   *  ─────────────────────────────────────────
   *  Idle          → Attack / TurnLeft / TurnRight / Block* / Death / AirDeath
   *  Attack        → Idle / Death
   *  TurnLeft      → Idle / Death
   *  TurnRight     → Idle / Death
   *  Block*        → Idle / Death
   *  Death         → (不转换，保持死亡)
   *  AirDeath      → (不转换，保持死亡)
   */
  run() {
    switch (this.currentState) {
      case this.stateMachines.get(PARAMS_NAME_ENUM.IDLE):
      case this.stateMachines.get(PARAMS_NAME_ENUM.ATTACK):
      case this.stateMachines.get(PARAMS_NAME_ENUM.TURNLEFT):
      case this.stateMachines.get(PARAMS_NAME_ENUM.TURNRIGHT):
      case this.stateMachines.get(PARAMS_NAME_ENUM.BLOCKTURNLEFT):
      case this.stateMachines.get(PARAMS_NAME_ENUM.BLOCKTURNRIGHT):
      case this.stateMachines.get(PARAMS_NAME_ENUM.BLOCKFRONT):
      case this.stateMachines.get(PARAMS_NAME_ENUM.BLOCKBACK):
      case this.stateMachines.get(PARAMS_NAME_ENUM.BLOCKLEFT):
      case this.stateMachines.get(PARAMS_NAME_ENUM.BLOCKRIGHT):
      case this.stateMachines.get(PARAMS_NAME_ENUM.DEATH):
      case this.stateMachines.get(PARAMS_NAME_ENUM.AIRDEATH):
        if (this.params.get(PARAMS_NAME_ENUM.DEATH).value) {
          this.currentState = this.stateMachines.get(PARAMS_NAME_ENUM.DEATH)
        } else if (this.params.get(PARAMS_NAME_ENUM.AIRDEATH).value) {
          this.currentState = this.stateMachines.get(PARAMS_NAME_ENUM.AIRDEATH)
        } else if (this.params.get(PARAMS_NAME_ENUM.TURNLEFT).value) {
          this.currentState = this.stateMachines.get(PARAMS_NAME_ENUM.TURNLEFT)
        } else if (this.params.get(PARAMS_NAME_ENUM.TURNRIGHT).value) {
          this.currentState = this.stateMachines.get(PARAMS_NAME_ENUM.TURNRIGHT)
        } else if (this.params.get(PARAMS_NAME_ENUM.BLOCKFRONT).value) {
          this.currentState = this.stateMachines.get(PARAMS_NAME_ENUM.BLOCKFRONT)
        } else if (this.params.get(PARAMS_NAME_ENUM.BLOCKBACK).value) {
          this.currentState = this.stateMachines.get(PARAMS_NAME_ENUM.BLOCKBACK)
        } else if (this.params.get(PARAMS_NAME_ENUM.BLOCKLEFT).value) {
          this.currentState = this.stateMachines.get(PARAMS_NAME_ENUM.BLOCKLEFT)
        } else if (this.params.get(PARAMS_NAME_ENUM.BLOCKRIGHT).value) {
          this.currentState = this.stateMachines.get(PARAMS_NAME_ENUM.BLOCKRIGHT)
        } else if (this.params.get(PARAMS_NAME_ENUM.BLOCKTURNLEFT).value) {
          this.currentState = this.stateMachines.get(PARAMS_NAME_ENUM.BLOCKTURNLEFT)
        } else if (this.params.get(PARAMS_NAME_ENUM.BLOCKTURNRIGHT).value) {
          this.currentState = this.stateMachines.get(PARAMS_NAME_ENUM.BLOCKTURNRIGHT)
        } else if (this.params.get(PARAMS_NAME_ENUM.ATTACK).value) {
          this.currentState = this.stateMachines.get(PARAMS_NAME_ENUM.ATTACK)
        } else if (this.params.get(PARAMS_NAME_ENUM.IDLE).value) {
          this.currentState = this.stateMachines.get(PARAMS_NAME_ENUM.IDLE)
        } else {
          this.currentState = this.currentState
        }
        break
      default:
        this.currentState = this.stateMachines.get(PARAMS_NAME_ENUM.IDLE)//默认状态为待机
        break
    }
  }
}