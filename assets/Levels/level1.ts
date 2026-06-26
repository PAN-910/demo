/**
 * @module Level1
 * @description 第 1 关 - 教学关卡
 * 
 * 关卡配置说明：
 * - 地图大小：10 列 x 10 行
 * - 敌人数量：1 个（木骷髅）
 * - 陷阱：无
 * - 难度：简单（教学关）
 * 
 * 数据结构：
 * - mapInfo: 二维数组，每个元素代表一个格子的瓦片类型和贴图
 * - player: 玩家初始位置、方向、状态
 * - enemies: 敌人配置数组
 * - spikes: 尖刺陷阱配置数组
 * - bursts: 地裂配置数组
 * - door: 出口门配置
 * 
 * 坐标系统：
 * - x: 列索引（从左到右 0-9）
 * - y: 行索引（从上到下 0-9）
 * - 原点 (0,0) 在左上角
 */

import { TILE_TYPE_ENUM, DIRECTION_ENUM, ENTITY_TYPE_ENUM, ENTITY_STATE_ENUM } from '../Enum';
import { IEntity, ILevel, ISpikes } from './index';

/**
 * 地图瓦片配置（二维数组）
 * 结构：mapInfo[行][列] = 瓦片对象
 * 
 * 瓦片对象属性：
 * - src: 贴图资源编号（对应 resources/texture/tile/ 目录下的图片编号）
 * - type: 瓦片类型（决定是否可以通行、碰撞等）
 * 
 * 常见贴图编号：
 * - 1: 地板（可通行）
 * - 5: 纵向墙壁（不可通行）
 * - 9: 横向墙壁（不可通行）
 * - 13: 左下角墙壁
 * - 14: 右下角墙壁
 * - 16: 左上角墙壁
 * - 15: 右上角墙壁
 * - 17-19: 悬崖（不可通行但可转身）
 * - 20-21: 特殊墙壁
 * 
 * null 值表示空白区域（不渲染）
 */
const mapInfo = [
  // ========== 第 0 行（y=0，最顶部） ==========
  [
    { src: null, type: null },  // (0,0) 空白
    { src: null, type: null },  // (1,0) 空白
    { src: null, type: null },  // (2,0) 空白
    { src: null, type: null },  // (3,0) 空白
    { src: 16, type: TILE_TYPE_ENUM.WALL_LEFT_TOP },    // (4,0) 左上角墙壁
    { src: 5, type: TILE_TYPE_ENUM.WALL_COLUMN },       // (5,0) 纵向墙壁
    { src: 5, type: TILE_TYPE_ENUM.WALL_COLUMN },       // (6,0) 纵向墙壁
    { src: 5, type: TILE_TYPE_ENUM.WALL_COLUMN },       // (7,0) 纵向墙壁
    { src: 13, type: TILE_TYPE_ENUM.WALL_LEFT_BOTTOM }, // (8,0) 左下角墙壁
    { src: 18, type: TILE_TYPE_ENUM.CLIFF_LEFT },       // (9,0) 悬崖左端
  ],
  
  // ========== 第 1 行（y=1） ==========
  [
    { src: 16, type: TILE_TYPE_ENUM.WALL_LEFT_TOP },    // (0,1) 左上角墙壁
    { src: 5, type: TILE_TYPE_ENUM.WALL_COLUMN },       // (1,1) 纵向墙壁
    { src: 5, type: TILE_TYPE_ENUM.WALL_COLUMN },       // (2,1) 纵向墙壁
    { src: 5, type: TILE_TYPE_ENUM.WALL_COLUMN },       // (3,1) 纵向墙壁
    { src: 14, type: TILE_TYPE_ENUM.WALL_RIGHT_BOTTOM }, // (4,1) 右下角墙壁
    { src: 1, type: TILE_TYPE_ENUM.FLOOR },             // (5,1) 地板（可通行）
    { src: 1, type: TILE_TYPE_ENUM.FLOOR },             // (6,1) 地板
    { src: 1, type: TILE_TYPE_ENUM.FLOOR },             // (7,1) 地板
    { src: 21, type: TILE_TYPE_ENUM.WALL_RIGHT_BOTTOM }, // (8,1) 特殊右下角墙壁
    { src: 17, type: TILE_TYPE_ENUM.CLIFF_CENTER },     // (9,1) 悬崖中间
  ],
  
  // ========== 第 2 行（y=2） ==========
  [
    { src: 9, type: TILE_TYPE_ENUM.WALL_ROW },          // (0,2) 横向墙壁
    { src: 1, type: TILE_TYPE_ENUM.FLOOR },             // (1,2) 地板
    { src: 1, type: TILE_TYPE_ENUM.FLOOR },             // (2,2) 地板
    { src: 1, type: TILE_TYPE_ENUM.FLOOR },             // (3,2) 地板
    { src: 1, type: TILE_TYPE_ENUM.FLOOR },             // (4,2) 地板
    { src: 1, type: TILE_TYPE_ENUM.FLOOR },             // (5,2) 地板
    { src: 1, type: TILE_TYPE_ENUM.FLOOR },             // (6,2) 地板
    { src: 1, type: TILE_TYPE_ENUM.FLOOR },             // (7,2) 地板
    { src: 1, type: TILE_TYPE_ENUM.FLOOR },             // (8,2) 地板
    { src: 17, type: TILE_TYPE_ENUM.CLIFF_CENTER },     // (9,2) 悬崖中间
  ],
  
  // ========== 第 3 行（y=3） ==========
  [
    { src: 9, type: TILE_TYPE_ENUM.WALL_ROW },          // (0,3) 横向墙壁
    { src: 1, type: TILE_TYPE_ENUM.FLOOR },             // (1,3) 地板
    { src: 1, type: TILE_TYPE_ENUM.FLOOR },             // (2,3) 地板
    { src: 16, type: TILE_TYPE_ENUM.WALL_LEFT_TOP },    // (3,3) 左上角墙壁
    { src: 13, type: TILE_TYPE_ENUM.WALL_LEFT_BOTTOM }, // (4,3) 左下角墙壁
    { src: 1, type: TILE_TYPE_ENUM.FLOOR },             // (5,3) 地板
    { src: 1, type: TILE_TYPE_ENUM.FLOOR },             // (6,3) 地板
    { src: 1, type: TILE_TYPE_ENUM.FLOOR },             // (7,3) 地板
    { src: 20, type: TILE_TYPE_ENUM.WALL_LEFT_BOTTOM }, // (8,3) 特殊左下角墙壁
    { src: 17, type: TILE_TYPE_ENUM.CLIFF_CENTER },     // (9,3) 悬崖中间
  ],
  
  // ========== 第 4 行（y=4） ==========
  [
    { src: 15, type: TILE_TYPE_ENUM.WALL_RIGHT_TOP },   // (0,4) 右上角墙壁
    { src: 13, type: TILE_TYPE_ENUM.WALL_LEFT_BOTTOM }, // (1,4) 左下角墙壁
    { src: 1, type: TILE_TYPE_ENUM.FLOOR },             // (2,4) 地板
    { src: 9, type: TILE_TYPE_ENUM.WALL_ROW },          // (3,4) 横向墙壁
    { src: 15, type: TILE_TYPE_ENUM.WALL_RIGHT_TOP },   // (4,4) 右上角墙壁
    { src: 5, type: TILE_TYPE_ENUM.WALL_COLUMN },       // (5,4) 纵向墙壁
    { src: 5, type: TILE_TYPE_ENUM.WALL_COLUMN },       // (6,4) 纵向墙壁
    { src: 5, type: TILE_TYPE_ENUM.WALL_COLUMN },       // (7,4) 纵向墙壁
    { src: 14, type: TILE_TYPE_ENUM.WALL_RIGHT_BOTTOM }, // (8,4) 右下角墙壁
    { src: 19, type: TILE_TYPE_ENUM.CLIFF_RIGHT },      // (9,4) 悬崖右端
  ],
  
  // ========== 第 5 行（y=5） ==========
  [
    { src: null, type: null },  // (0,5) 空白
    { src: 9, type: TILE_TYPE_ENUM.WALL_ROW },          // (1,5) 横向墙壁
    { src: 1, type: TILE_TYPE_ENUM.FLOOR },             // (2,5) 地板
    { src: 9, type: TILE_TYPE_ENUM.WALL_ROW },          // (3,5) 横向墙壁
    { src: 16, type: TILE_TYPE_ENUM.WALL_LEFT_TOP },    // (4,5) 左上角墙壁
    { src: 5, type: TILE_TYPE_ENUM.WALL_COLUMN },       // (5,5) 纵向墙壁
    { src: 5, type: TILE_TYPE_ENUM.WALL_COLUMN },       // (6,5) 纵向墙壁
    { src: 5, type: TILE_TYPE_ENUM.WALL_COLUMN },       // (7,5) 纵向墙壁
    { src: 13, type: TILE_TYPE_ENUM.WALL_LEFT_BOTTOM }, // (8,5) 左下角墙壁
    { src: 18, type: TILE_TYPE_ENUM.CLIFF_LEFT },       // (9,5) 悬崖左端
  ],
  
  // ========== 第 6 行（y=6） ==========
  [
    { src: 16, type: TILE_TYPE_ENUM.WALL_LEFT_TOP },    // (0,6) 左上角墙壁
    { src: 14, type: TILE_TYPE_ENUM.WALL_RIGHT_BOTTOM }, // (1,6) 右下角墙壁
    { src: 1, type: TILE_TYPE_ENUM.FLOOR },             // (2,6) 地板
    { src: 15, type: TILE_TYPE_ENUM.WALL_RIGHT_TOP },   // (3,6) 右上角墙壁
    { src: 14, type: TILE_TYPE_ENUM.WALL_RIGHT_BOTTOM }, // (4,6) 右下角墙壁
    { src: 1, type: TILE_TYPE_ENUM.FLOOR },             // (5,6) 地板
    { src: 1, type: TILE_TYPE_ENUM.FLOOR },             // (6,6) 地板
    { src: 1, type: TILE_TYPE_ENUM.FLOOR },             // (7,6) 地板
    { src: 21, type: TILE_TYPE_ENUM.WALL_RIGHT_BOTTOM }, // (8,6) 特殊右下角墙壁
    { src: 19, type: TILE_TYPE_ENUM.CLIFF_RIGHT },      // (9,6) 悬崖右端
  ],
  
  // ========== 第 7 行（y=7） ==========
  [
    { src: 9, type: TILE_TYPE_ENUM.WALL_ROW },          // (0,7) 横向墙壁
    { src: 1, type: TILE_TYPE_ENUM.FLOOR },             // (1,7) 地板
    { src: 1, type: TILE_TYPE_ENUM.FLOOR },             // (2,7) 地板
    { src: 1, type: TILE_TYPE_ENUM.FLOOR },             // (3,7) 地板
    { src: 1, type: TILE_TYPE_ENUM.FLOOR },             // (4,7) 地板
    { src: 1, type: TILE_TYPE_ENUM.FLOOR },             // (5,7) 地板
    { src: 1, type: TILE_TYPE_ENUM.FLOOR },             // (6,7) 地板
    { src: 1, type: TILE_TYPE_ENUM.FLOOR },             // (7,7) 地板
    { src: 1, type: TILE_TYPE_ENUM.FLOOR },             // (8,7) 地板
    { src: 17, type: TILE_TYPE_ENUM.CLIFF_CENTER },     // (9,7) 悬崖中间
  ],
  
  // ========== 第 8 行（y=8） ==========
  [
    { src: 9, type: TILE_TYPE_ENUM.WALL_ROW },          // (0,8) 横向墙壁
    { src: 1, type: TILE_TYPE_ENUM.FLOOR },             // (1,8) 地板
    { src: 1, type: TILE_TYPE_ENUM.FLOOR },             // (2,8) 地板 ← 玩家出生点
    { src: 16, type: TILE_TYPE_ENUM.WALL_LEFT_TOP },    // (3,8) 左上角墙壁
    { src: 13, type: TILE_TYPE_ENUM.WALL_LEFT_BOTTOM }, // (4,8) 左下角墙壁
    { src: 1, type: TILE_TYPE_ENUM.FLOOR },             // (5,8) 地板
    { src: 1, type: TILE_TYPE_ENUM.FLOOR },             // (6,8) 地板
    { src: 1, type: TILE_TYPE_ENUM.FLOOR },             // (7,8) 地板 ← 门的位置
    { src: 20, type: TILE_TYPE_ENUM.WALL_LEFT_BOTTOM }, // (8,8) 特殊左下角墙壁
    { src: 17, type: TILE_TYPE_ENUM.CLIFF_CENTER },     // (9,8) 悬崖中间
  ],
  
  // ========== 第 9 行（y=9，最底部） ==========
  [
    { src: 15, type: TILE_TYPE_ENUM.WALL_RIGHT_TOP },   // (0,9) 右上角墙壁
    { src: 5, type: TILE_TYPE_ENUM.WALL_COLUMN },       // (1,9) 纵向墙壁
    { src: 5, type: TILE_TYPE_ENUM.WALL_COLUMN },       // (2,9) 纵向墙壁
    { src: 14, type: TILE_TYPE_ENUM.WALL_RIGHT_BOTTOM }, // (3,9) 右下角墙壁
    { src: 15, type: TILE_TYPE_ENUM.WALL_RIGHT_TOP },   // (4,9) 右上角墙壁
    { src: 5, type: TILE_TYPE_ENUM.WALL_COLUMN },       // (5,9) 纵向墙壁
    { src: 5, type: TILE_TYPE_ENUM.WALL_COLUMN },       // (6,9) 纵向墙壁
    { src: 5, type: TILE_TYPE_ENUM.WALL_COLUMN },       // (7,9) 纵向墙壁
    { src: 14, type: TILE_TYPE_ENUM.WALL_RIGHT_BOTTOM }, // (8,9) 右下角墙壁
    { src: 19, type: TILE_TYPE_ENUM.CLIFF_RIGHT },      // (9,9) 悬崖右端
  ],
];

/**
 * 玩家配置
 * - x: 列索引（第 2 列）
 * - y: 行索引（第 8 行）
 * - direction: 初始面向方向（向上）
 * - state: 初始状态（待机）
 * - type: 实体类型（玩家）
 */
const player: IEntity = {
  x: 2,  // 第 2 列（从左数第 3 格）
  y: 8,  // 第 8 行（从上数第 9 格）
  direction: DIRECTION_ENUM.TOP,  // 初始面向：向上
  state: ENTITY_STATE_ENUM.IDLE,  // 初始状态：待机
  type: ENTITY_TYPE_ENUM.PLAYER,  // 实体类型：玩家
};

/**
 * 敌人配置数组
 * 本关有 1 个敌人：木骷髅
 * 
 * 敌人属性：
 * - x, y: 初始位置
 * - direction: 初始面向方向
 * - state: 初始状态
 * - type: 敌人类型（SKELETON_WOODEN=木骷髅，SKELETON_IRON=铁骷髅）
 */
const enemies: Array<IEntity> = [
  {
    x: 7,  // 第 7 列
    y: 6,  // 第 6 行
    direction: DIRECTION_ENUM.TOP,  // 面向：向上
    state: ENTITY_STATE_ENUM.IDLE,  // 状态：待机
    type: ENTITY_TYPE_ENUM.SKELETON_WOODEN,  // 类型：木骷髅（简单敌人）
  },
];

/**
 * 尖刺陷阱配置数组
 * 本关无尖刺（教学关）
 * 
 * 尖刺属性：
 * - x, y: 位置
 * - type: 尖刺类型（SPIKES_ONE, SPIKES_TWO 等）
 * - count: 初始触发次数
 */
const spikes: Array<ISpikes> = [];

/**
 * 地裂配置数组
 * 本关无地裂（教学关）
 * 
 * 地裂属性同敌人配置
 */
const bursts: Array<IEntity> = [];

/**
 * 出口门配置
 * - 玩家消灭所有敌人后门会打开
 * - 玩家进入门即可通关
 */
const door: IEntity = {
  x: 7,  // 第 7 列
  y: 8,  // 第 8 行
  direction: DIRECTION_ENUM.BOTTOM,  // 面向：向下
  state: ENTITY_STATE_ENUM.IDLE,     // 状态：待机
  type: ENTITY_TYPE_ENUM.DOOR,       // 类型：门
};

/**
 * 关卡总配置对象
 * 包含关卡的所有信息
 */
const level: ILevel = {
  mapInfo,   // 地图瓦片配置
  player,    // 玩家配置
  enemies,   // 敌人配置
  spikes,    // 尖刺配置
  bursts,    // 地裂配置
  door,      // 门配置
};

export default level;  // 导出关卡配置供 LevelManager 使用
