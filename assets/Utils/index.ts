/**
 * @module Utils
 * @description 工具函数集合 - 通用辅助函数
 * 
 * 包含的工具函数：
 * 1. 随机数生成
 * 2. UI 节点创建
 * 3. 资源排序
 * 
 * 使用方式：直接导入使用
 * import { randomByLength, createUINode } from '../Utils'
 */

import { Layers, Node, SpriteFrame, UITransform, Vec2 } from 'cc'

/**
 * 生成指定长度的随机数字字符串（用作唯一 ID）
 * @param n - 生成的数字长度
 * @returns {string} 随机数字字符串
 * 
 * 示例：
 * randomByLength(12) => "384756291034"
 * 
 * 应用场景：
 * - 实体唯一标识符（EntityManager.id）
 * - 区分不同的敌人实例
 */
export const randomByLength = (n: number) =>
  Array.from({ length: n }).reduce<string>((total: string) => total + Math.floor(Math.random() * 10), '')

/**
 * 生成指定范围的随机整数
 * @param start - 范围起始值（包含）
 * @param end - 范围结束值（不包含）
 * @returns {number} 随机整数
 * 
 * 示例：
 * randomByRange(0, 5) => 0~4 之间的随机数
 * 
 * 应用场景：
 * - 地图瓦片随机贴图
 * - 随机事件触发
 */
export const randomByRange = (start: number, end: number) => Math.floor(Math.random() * (end - start) + start)

/**
 * 获取 UI 2D 层级的位掩码
 * Layers.nameToLayer('UI_2D') 返回层级索引
 * 1 << index 转换为位掩码
 */
const getUIMaskNumber = () => 1 << Layers.nameToLayer('UI_2D')

/**
 * 创建 UI 节点（统一配置）
 * @param name - 节点名称（可选，默认空字符串）
 * @returns {Node} 配置好的 UI 节点
 * 
 * 统一配置：
 * - 层级：UI_2D
 * - 锚点：(0, 1) 左上角
 * - 组件：UITransform
 * 
 * 应用场景：
 * - 创建所有 UI 元素
 * - 创建游戏实体节点
 */
export const createUINode = (name: string = '') => {
  const node = new Node(name)
  node.layer = getUIMaskNumber()  // 设置 UI 层级
  const transform = node.addComponent(UITransform)
  transform.anchorPoint = new Vec2(0, 1)  // 锚点设为左上角
  return node
}

/**
 * 匹配文件名中的数字索引
 * 例如：'tile (1).png' → 1
 */
const INDEX_REG = /\((\d+)\)/

/**
 * 从字符串中提取数字
 * @param str - 包含数字的字符串
 * @returns {number} 提取的数字
 * 
 * 示例：
 * getNumberWithinString('tile (12)') => 12
 * getNumberWithinString('idle') => 0
 */
const getNumberWithinString = (str: string) => parseInt(str.match(INDEX_REG)?.[1] || '0')

/**
 * 对 SpriteFrame 数组按文件名中的数字排序
 * @param spriteFrame - SpriteFrame 数组
 * @returns {SpriteFrame[]} 排序后的数组
 * 
 * 作用：
 * 确保动画帧按正确顺序播放
 * 例如：idle (0).png → idle (1).png → idle (2).png
 * 
 * 应用场景：
 * - State.ts 中加载动画帧后排序
 */
export const sortSpriteFrame = (spriteFrame: Array<SpriteFrame>) =>
  spriteFrame.sort((a, b) => getNumberWithinString(a.name) - getNumberWithinString(b.name))
