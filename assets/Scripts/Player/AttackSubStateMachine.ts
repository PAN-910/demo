import DirectionSubStateMachine from '../../Base/DirectionSubStateMachine'
import StateMachine from '../../Base/StateMachine'
import { DIRECTION_ENUM, SHAKE_TYPE_ENUM } from '../../Enum'
import State, { ANIMATION_SPEED } from '../../Base/State'
import { AnimationClip } from 'cc'

/**
 * 攻击动画资源的基础路径
 * 所有方向的攻击动画都在 texture/player/attack 目录下
 */
const BASE_URL = 'texture/player/attack'

/**
 * @module AttackSubStateMachine
 * @description 玩家攻击子状态机 - 管理玩家攻击时的动画
 *
 * 职责：
 * 1. 为四个方向分别创建攻击动画状态
 * 2. 在攻击动画的特定帧触发屏幕震动效果（增强打击感）
 *
 * 动画特点：
 * - 单次播放（Normal模式）- 攻击是一次性动作，播放完就停止
 * - 带有帧事件 - 在第4帧时触发屏幕震动，模拟攻击的冲击力
 * - 四个方向都有独立动画 - 角色面向不同方向时攻击姿势不同
 *
 * 与其他模块的关系：
 * - 继承 DirectionSubStateMachine，获得按方向管理动画的能力
 * - 被 PlayerStateMachine 在 initStateMachines() 中创建并注册
 * - 通过帧事件调用 PlayerManager 的 onAttackShake 方法触发震动
 *
 * 资源路径示例：
 * - 上方攻击: texture/player/attack/top
 * - 下方攻击: texture/player/attack/bottom
 * - 左方攻击: texture/player/attack/left
 * - 右方攻击: texture/player/attack/right
 *
 * 帧事件说明：
 * - frame: ANIMATION_SPEED * 4 表示在第4帧触发事件
 * - func: 'onAttackShake' 表示调用 PlayerManager 的 onAttackShake 方法
 * - params: [SHAKE_TYPE_ENUM.*] 传递震动的方向参数
 */
export default class AttackSubStateMachine extends DirectionSubStateMachine {
  /**
   * constructor - 构造函数，初始化所有方向的攻击动画状态
   * @param fsm - 所属的状态机实例（PlayerStateMachine）
   *
   * 初始化内容：
   * 创建四个方向的 State 对象，每个 State 包含：
   * - fsm: 状态机引用
   * - path: 动画资源路径
   * - mode: 动画循环模式（Normal = 播放一次后停止）
   * - speed: 动画播放速度
   * - events: 帧事件数组（在特定帧触发的回调函数）
   */
  constructor(fsm: StateMachine) {
    super(fsm)

    // 创建上方攻击状态 - 当玩家朝上攻击时使用
    this.stateMachines.set(
      DIRECTION_ENUM.TOP,
      new State(
        fsm,
        `${BASE_URL}/top`,                    // 动画资源路径
        AnimationClip.WrapMode.Normal,         // 单次播放模式（不是循环）
        ANIMATION_SPEED,                       // 动画播放速度
        [
          // 帧事件：在第4帧时触发屏幕震动
          {
            frame: ANIMATION_SPEED * 4,        // 第4帧时触发（剑击中的瞬间）
            func: 'onAttackShake',             // 调用 PlayerManager 的方法
            params: [SHAKE_TYPE_ENUM.TOP],     // 向上震动
          },
        ],
      ),
    )

    // 创建下方攻击状态 - 当玩家朝下攻击时使用
    this.stateMachines.set(
      DIRECTION_ENUM.BOTTOM,
      new State(
        fsm,
        `${BASE_URL}/bottom`,                 // 动画资源路径
        AnimationClip.WrapMode.Normal,         // 单次播放模式
        ANIMATION_SPEED,
        [
          // 帧事件：在第4帧时触发屏幕震动
          {
            frame: ANIMATION_SPEED * 4,
            func: 'onAttackShake',
            params: [SHAKE_TYPE_ENUM.BOTTOM],  // 向下震动
          },
        ],
      ),
    )

    // 创建左方攻击状态 - 当玩家朝左攻击时使用
    this.stateMachines.set(
      DIRECTION_ENUM.LEFT,
      new State(
        fsm,
        `${BASE_URL}/left`,                   // 动画资源路径
        AnimationClip.WrapMode.Normal,         // 单次播放模式
        ANIMATION_SPEED,
        [
          // 帧事件：在第4帧时触发屏幕震动
          {
            frame: ANIMATION_SPEED * 4,
            func: 'onAttackShake',
            params: [SHAKE_TYPE_ENUM.LEFT],    // 向左震动
          },
        ],
      ),
    )

    // 创建右方攻击状态 - 当玩家朝右攻击时使用
    this.stateMachines.set(
      DIRECTION_ENUM.RIGHT,
      new State(
        fsm,
        `${BASE_URL}/right`,                  // 动画资源路径
        AnimationClip.WrapMode.Normal,         // 单次播放模式
        ANIMATION_SPEED,
        [
          // 帧事件：在第4帧时触发屏幕震动
          {
            frame: ANIMATION_SPEED * 4,
            func: 'onAttackShake',
            params: [SHAKE_TYPE_ENUM.RIGHT],   // 向右震动
          },
        ],
      ),
    )
  }
}