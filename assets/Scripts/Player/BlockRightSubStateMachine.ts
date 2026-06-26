import DirectionSubStateMachine from '../../Base/DirectionSubStateMachine'
import StateMachine from '../../Base/StateMachine'
import { DIRECTION_ENUM } from '../../Enum'
import State from '../../Base/State'

/**
 * 右面被阻挡动画资源的基础路径
 * 所有方向的右面被阻挡动画都在 texture/player/blockright 目录下
 */
const BASE_URL = 'texture/player/blockright'

/**
 * @module BlockRightSubStateMachine
 * @description 玩家右面子状态机 - 管理玩家右面被阻挡时的动画
 *
 * 职责：
 * 1. 为四个方向分别创建右面被阻挡的动画状态
 * 2. 当玩家试图向右侧移动但遇到障碍物时播放此动画
 *
 * 动画特点：
 * - 单次播放（Normal模式）- 阻挡表情是一次性动作
 * - 四个方向都有独立动画 - 角色面向不同方向时，右面被阻挡的表情不同
 *
 * 与其他模块的关系：
 * - 继承 DirectionSubStateMachine，获得按方向管理动画的能力
 * - 被 PlayerStateMachine 在 initStateMachines() 中创建并注册
 *
 * 使用场景：
 * 当玩家按右键移动时，如果右方有障碍物，
 * PlayerManager 的 willBlock() 方法检测到后会设置 state = BLOCKRIGHT 触发此状态机
 *
 * 触发条件详解：
 * - 玩家朝上 → 按右键 → 右方有障碍 → 播放 blockright 动画
 * - 玩家朝下 → 按右键 → 右方有障碍 → 播放 blockright 动画
 * - 玩家朝左 → 按右键 → 右方有障碍 → 播放 blockright 动画（也是背面阻挡）
 * - 玩家朝右 → 按右键 → 右方有障碍 → 播放 blockright 动画（也是正面阻挡）
 *
 * 注意：这里的"右面"指的是屏幕坐标系的右侧（x 增大的方向）
 *
 * 动画播放完毕后自动回归 IDLE 状态（由 PlayerStateMachine 的 initAnimationEvent 处理）
 *
 * 资源路径示例：
 * - 朝上时右面被挡: texture/player/blockright/top
 * - 朝下时右面被挡: texture/player/blockright/bottom
 * - 朝左时右面被挡: texture/player/blockright/left
 * - 朝右时右面被挡: texture/player/blockright/right
 */
export default class BlockRightSubStateMachine extends DirectionSubStateMachine {
  /**
   * constructor - 构造函数，初始化所有方向的右面被阻挡动画状态
   * @param fsm - 所属的状态机实例（PlayerStateMachine）
   */
  constructor(fsm: StateMachine) {
    super(fsm)

    // 创建朝上时右面被阻挡的状态
    this.stateMachines.set(DIRECTION_ENUM.TOP, new State(fsm, `${BASE_URL}/top`))

    // 创建朝下时右面被阻挡的状态
    this.stateMachines.set(DIRECTION_ENUM.BOTTOM, new State(fsm, `${BASE_URL}/bottom`))

    // 创建朝左时右面被阻挡的状态
    this.stateMachines.set(DIRECTION_ENUM.LEFT, new State(fsm, `${BASE_URL}/left`))

    // 创建朝右时右面被阻挡的状态
    this.stateMachines.set(DIRECTION_ENUM.RIGHT, new State(fsm, `${BASE_URL}/right`))
  }
}