import { _decorator, Component, Node } from 'cc'
import EventManager from '../../Runtime/EventManager'
import { CONTROLLER_ENUM, EVENT_ENUM } from '../../Enum'
const { ccclass, property } = _decorator

@ccclass('ControllerManager')
export class ControllerManager extends Component {//extends Component：这是 Cocos 脚本，可以挂在节点上
  handleCtrl(event: Event, type: string) {
    EventManager.Instance.emit(EVENT_ENUM.PLAYER_CTRL, type as CONTROLLER_ENUM)//emit = 发广播 / 发消息
    //例子：
    //玩家移动时，通过 EventManager.emit(EVENT_ENUM.PLAYER_CTRL, CONTROLLER_ENUM.MOVE) 发送移动指令
    //玩家攻击时，通过 EventManager.emit(EVENT_ENUM.PLAYER_CTRL, CONTROLLER_ENUM.ATTACK) 发送攻击指令
  }
}
