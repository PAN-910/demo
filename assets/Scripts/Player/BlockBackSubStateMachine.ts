import DirectionSubStateMachine from '../../Base/DirectionSubStateMachine'
import StateMachine from '../../Base/StateMachine'
import { DIRECTION_ENUM } from '../../Enum'
import State from '../../Base/State'

/**
 * 背面被阻挡动画资源的基础路径
 * 所有方向的背面被阻挡动画都在 texture/player/blockback 目录下
 */
const BASE_URL = 'texture/player/blockback'

/**
 * @module BlockBackSubStateMachine
 * @description 玩家背面子状态机 - 管理玩家背面被阻挡时的动画
 *
 * 职责：
 * 1. 为四个方向分别创建背面被阻挡的动画状态
 * 2. 当玩家试图向后移动但遇到障碍物时播放此动画
 *
 * 动画特点：
 * - 单次播放（Normal模式）- 阻挡表情是一次性动作
 * - 四个方向都有独立动画 - 角色面向不同方向时，背面被阻挡的表情不同
 *
 * 与其他模块的关系：
 * - 继承 DirectionSubStateMachine，获得按方向管理动画的能力
 * - 被 PlayerStateMachine 在 initStateMachines() 中创建并注册
 *
 * 使用场景：
 * 当玩家按与当前朝向相反的方向键移动时，如果后方有障碍物，
 * PlayerManager 的 willBlock() 方法检测到后会设置 state = BLOCKBACK 触发此状态机
 *
 * 触发条件详解：
 * - 玩家朝上 → 按下键 → 后方有障碍 → 播放 blockback 动画
 * - 玩家朝下 → 按上键 → 后方有障碍 → 播放 blockback 动画
 * - 玩家朝左 → 按右键 → 后方有障碍 → 播放 blockback 动画
 * - 玩家朝右 → 按左键 → 后方有障碍 → 播放 blockback 动画
 *
 * 注意：这里的"背面"指的是玩家当前朝向的相反方向
 *
 * 动画播放完毕后自动回归 IDLE 状态（由 PlayerStateMachine 的 initAnimationEvent 处理）
 *
 * 资源路径示例：
 * - 朝上时背面被挡: texture/player/blockback/top
 * - 朝下时背面被挡: texture/player/blockback/bottom
 * - 朝左时背面被挡: texture/player/blockback/left
 * - 朝右时背面被挡: texture/player/blockback/right
 */
export default class BlockBackSubStateMachine extends DirectionSubStateMachine {
  /**
   * constructor - 构造函数，初始化所有方向的背面被阻挡动画状态
   * @param fsm - 所属的状态机实例（PlayerStateMachine）
   */
  constructor(fsm: StateMachine) {
    super(fsm)

    // 创建朝上时背面被阻挡的状态 - 当玩家朝上并后方有障碍时使用
    this.stateMachines.set(DIRECTION_ENUM.TOP, new State(fsm, `${BASE_URL}/top`))

    // 创建朝下时背面被阻挡的状态 - 当玩家朝下并后方有障碍时使用
    this.stateMachines.set(DIRECTION_ENUM.BOTTOM, new State(fsm, `${BASE_URL}/bottom`))

    // 创建朝左时背面被阻挡的状态 - 当玩家朝左并后方有障碍时使用
    this.stateMachines.set(DIRECTION_ENUM.LEFT, new State(fsm, `${BASE_URL}/left`))

    // 创建朝右时背面被阻挡的状态 - 当玩家朝右并后方有障碍时使用
    this.stateMachines.set(DIRECTION_ENUM.RIGHT, new State(fsm, `${BASE_URL}/right`))
  }
}