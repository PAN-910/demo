/**
 * @module Enum
 * @description 全局枚举定义 - 游戏所有常量的集中管理
 * 
 * 作用：
 * 1. 统一管理游戏中的所有常量
 * 2. 提供类型安全，避免硬编码字符串
 * 3. 便于维护和重构
 * 
 * 使用示例：
 * if (state === ENTITY_STATE_ENUM.DEATH) {
 *   // 处理死亡逻辑
 * }
 */

/**
 * 地图瓦片类型枚举
 * 用于配置关卡地图中的不同瓦片类型
 */
export enum TILE_TYPE_ENUM {
  // 墙壁类（不可通行）- export → 导出，让其他文件可以使用，enum → 声明一个枚举类型
  WALL_ROW = 'WALL_ROW',           // 横向墙壁
  WALL_COLUMN = 'WALL_COLUMN',     // 纵向墙壁
  WALL_LEFT_TOP = 'WALL_LEFT_TOP', // 左上角墙壁
  WALL_RIGHT_TOP = 'WALL_RIGHT_TOP',   // 右上角墙壁
  WALL_LEFT_BOTTOM = 'WALL_LEFT_BOTTOM', // 左下角墙壁
  WALL_RIGHT_BOTTOM = 'WALL_RIGHT_BOTTOM', // 右下角墙壁
  
  // 悬崖类（不可通行但可转身）
  CLIFF_LEFT = 'CLIFF_ROW_START',    // 悬崖左端
  CLIFF_CENTER = 'CLIFF_ROW_CENTER', // 悬崖中间
  CLIFF_RIGHT = 'CLIFF_ROW_END',     // 悬崖右端
  
  // 地面类（可通行）
  FLOOR = 'FLOOR',  // 普通地板
}

/**
 * 活动单位类型枚举
 * 所有游戏中的可移动/可交互实体
 */
export enum ENTITY_TYPE_ENUM {
  PLAYER = 'PLAYER',            // 玩家
  SKELETON_WOODEN = 'SKELETON_WOODEN',  // 木骷髅
  SKELETON_IRON = 'SKELETON_IRON',      // 铁骷髅
  SPIKES_ONE = 'SPIKES_ONE',    // 单尖刺
  SPIKES_TWO = 'SPIKES_TWO',    // 双尖刺
  SPIKES_THREE = 'SPIKES_THREE', // 三尖刺
  SPIKES_FOUR = 'SPIKES_FOUR',   // 四尖刺
  BURST = 'BURST',              // 地裂
  DOOR = 'DOOR',                // 门
  SMOKE = 'SMOKE',              // 烟雾效果
}

/**
 * 角色方向枚举
 * 用于控制角色朝向和动画播放
 */
export enum DIRECTION_ENUM {
  LEFT = 'LEFT',    // 向左
  RIGHT = 'RIGHT',  // 向右
  TOP = 'TOP',      // 向上
  BOTTOM = 'BOTTOM',// 向下
}

/**
 * 控制按钮枚举
 * UI 控制按钮的类型
 */
export enum CONTROLLER_ENUM {
  LEFT = 'LEFT',       // 左移按钮
  RIGHT = 'RIGHT',     // 右移按钮
  TOP = 'TOP',         // 上移按钮
  BOTTOM = 'BOTTOM',   // 下移按钮
  TURNLEFT = 'TURNLEFT',   // 左转按钮
  TURNRIGHT = 'TURNRIGHT', // 右转按钮
}

/**
 * 角色状态枚举
 * 所有可能的行为状态
 */
export enum ENTITY_STATE_ENUM {
  IDLE = 'IDLE',           // 待机
  ATTACK = 'ATTACK',       // 攻击
  TURNLEFT = 'TURNLEFT',   // 左转
  TURNRIGHT = 'TURNRIGHT', // 右转
  BLOCKFRONT = 'BLOCKFRONT',     // 前方阻挡
  BLOCKBACK = 'BLOCKBACK',       // 后方阻挡
  BLOCKLEFT = 'BLOCKLEFT',       // 左侧阻挡
  BLOCKRIGHT = 'BLOCKRIGHT',     // 右侧阻挡
  BLOCKTURNLEFT = 'BLOCKTURNLEFT',   // 左转阻挡
  BLOCKTURNRIGHT = 'BLOCKTURNRIGHT', // 右转阻挡
  DEATH = 'DEATH',         // 死亡（地面）
  AIRDEATH = 'AIRDEATH',   // 死亡（空中/地裂）
}

/**
 * 事件类型枚举
 * 事件系统中使用的所有事件名称
 */
export enum EVENT_ENUM {
  PLAYER_CTRL = 'PLAYER_CTRL',         // 玩家控制输入
  PLAYER_MOVE_END = 'PLAYER_MOVE_END', // 玩家移动结束
  ATTACK_ENEMY = 'ATTACK_ENEMY',       // 攻击敌人
  ATTACK_PLAYER = 'ATTACK_PLAYER',     // 攻击玩家
  RECORD_STEP = 'RECORD_STEP',         // 记录步骤
  REVOKE_STEP = 'REVOKE_STEP',         // 撤回步骤
  SCREEN_SHAKE = 'SCREEN_SHAKE',       // 屏幕震动
  NEXT_LEVEL = 'NEXT_LEVEL',           // 下一关
  RESTART_LEVEL = 'RESTART_LEVEL',     // 重新开始
  OPENDOOR = 'OPENDOOR',               // 开门
  GAME_START = 'GAME_START',           // 游戏开始
  GAME_OVER = 'GAME_OVER',             // 游戏结束
  DOOR_OPEN = 'DOOR_OPEN',             // 门已打开
  SHOW_SMOKE = 'SHOW_SMOKE',           // 显示烟雾
  PLAYER_BORN = 'PLAYER_BORN',         // 玩家出生
  QUIT_BATTLE = 'QUIT_BATTLE',         // 退出战斗
}

/**
 * 有限状态机参数类型枚举
 * 定义状态机参数的数据类型
 */
export enum FSM_PARAM_TYPE_ENUM {
  NUMBER = 'NUMBER',    // 数字类型（方向、计数等）
  TRIGGER = 'TRIGGER',  // 触发器类型（状态切换）
}

/**
 * 方向顺序枚举
 * 将方向映射为数字索引（用于数组/Map 访问）
 * 映射关系：TOP(0), BOTTOM(1), LEFT(2), RIGHT(3)
 */
export enum DIRECTION_ORDER_ENUM {
  TOP = 0,
  BOTTOM = 1,
  LEFT = 2,
  RIGHT = 3,
}

/**
 * 尖刺类型与最大触发次数映射
 * 例如：SPIKES_ONE 最大触发 2 次（0→1→2→0）
 */
export enum SPIKES_TYPE_MAP_TOTAL_COUNT_ENUM {
  SPIKES_ONE = 2,    // 单尖刺：2 次
  SPIKES_TWO = 3,    // 双尖刺：3 次
  SPIKES_THREE = 4,  // 三尖刺：4 次
  SPIKES_FOUR = 5,   // 四尖刺：5 次
}

/**
 * 尖刺当前触发次数枚举
 * 用于状态机参数命名
 */
export enum SPIKES_COUNT_ENUM {
  ZERO = 'ZERO',   // 0 次
  ONE = 'ONE',     // 1 次
  TWO = 'TWO',     // 2 次
  THREE = 'THREE', // 3 次
  FOUR = 'FOUR',   // 4 次
  FIVE = 'FIVE',   // 5 次
}

/**
 * 尖刺次数与数字映射
 * 用于将枚举值转换为数字进行比较
 */
export enum SPIKES_COUNT_MAP_NUMBER_ENUM {
  ZERO = 0,
  ONE = 1,
  TWO = 2,
  THREE = 3,
  FOUR = 4,
  FIVE = 5,
}

/**
 * 状态机参数名称枚举
 * 所有状态机使用的参数名称
 */
export enum PARAMS_NAME_ENUM {
  // 行为状态
  IDLE = 'IDLE',
  ATTACK = 'ATTACK',
  TURNLEFT = 'TURNLEFT',
  TURNRIGHT = 'TURNRIGHT',
  BLOCKFRONT = 'BLOCKFRONT',
  BLOCKBACK = 'BLOCKBACK',
  BLOCKLEFT = 'BLOCKLEFT',
  BLOCKRIGHT = 'BLOCKRIGHT',
  BLOCKTURNLEFT = 'BLOCKTURNLEFT',
  BLOCKTURNRIGHT = 'BLOCKTURNRIGHT',
  DEATH = 'DEATH',
  AIRDEATH = 'AIRDEATH',
  
  // 方向参数
  DIRECTION = 'DIRECTION',
  
  // 地刺专用参数
  SPIKES_TOTAL_COUNT = 'SPIKES_TOTAL_COUNT',  // 总次数
  SPIKES_CUR_COUNT = 'SPIKES_CUR_COUNT',      // 当前次数
}

/**
 * 屏幕震动类型枚举
 * 控制震动方向
 */
export enum SHAKE_TYPE_ENUM {
  TOP = 'TOP',      // 向上震动
  BOTTOM = 'BOTTOM',// 向下震动
  LEFT = 'LEFT',    // 向左震动
  RIGHT = 'RIGHT',  // 向右震动
}

/**
 * 场景名称枚举
 * 游戏中的所有场景
 */
export enum SCENE_ENUM {
  Loading = 'Loading',  // 加载场景
  Start = 'Start',      // 开始菜单场景
  Battle = 'Battle',    // 战斗场景
}
