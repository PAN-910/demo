/**
 * @module Singleton
 * @description 泛型单例模式基类
 * 
 * 设计模式：单例模式（Singleton Pattern）
 * 作用：确保一个类只有一个实例，并提供全局访问点
 * 
 * 应用场景：
 * 1. DataManager - 全局游戏数据管理
 * 2. EventManager - 全局事件中心
 * 3. ResourceManager - 资源加载管理
 * 4. FaderManager - 场景过渡效果管理
 * 
 * 使用示例：
 * class MyManager extends Singleton {
 *   static get Instance() {
 *     return super.GetInstance<MyManager>()
 *   }
 * }
 * 
 * const manager = MyManager.Instance
 */

export default class Singleton {
  // 静态私有变量，存储唯一实例
  private static _instance: any = null

  /**
   * 获取单例实例的泛型方法
   * @template T - 子类类型
   * @returns {T} 单例实例
   */
  static GetInstance<T>(): T {
    // 懒汉式单例：第一次调用时才创建实例
    if (this._instance === null) {
      this._instance = new this()
    }
    return this._instance
  }
}
