import { ButtonState, FSMEvent } from '../types';
import './InteractionPanel.css';

interface InteractionPanelProps {
  currentState: ButtonState;
  onEvent: (event: FSMEvent) => void;
  stateLabels: Record<ButtonState, string>;
}

interface InteractionButton {
  event: FSMEvent;
  label: string;
  description: string;
  disabledStates: ButtonState[];
}

const interactionButtons: InteractionButton[] = [
  {
    event: 'hover',
    label: '悬停',
    description: '模拟鼠标悬停按钮',
    disabledStates: ['disabled', 'loading']
  },
  {
    event: 'leave',
    label: '离开',
    description: '模拟鼠标离开按钮',
    disabledStates: ['disabled', 'loading']
  },
  {
    event: 'press',
    label: '按下',
    description: '模拟鼠标按下按钮',
    disabledStates: ['disabled', 'loading']
  },
  {
    event: 'release',
    label: '释放',
    description: '模拟鼠标释放按钮',
    disabledStates: ['disabled', 'loading']
  },
  {
    event: 'disable',
    label: '禁用',
    description: '将按钮设置为禁用状态',
    disabledStates: ['disabled']
  },
  {
    event: 'enable',
    label: '启用',
    description: '将按钮从禁用状态恢复',
    disabledStates: ['idle', 'hover', 'pressed', 'loading']
  },
  {
    event: 'load',
    label: '加载',
    description: '将按钮设置为加载状态',
    disabledStates: ['disabled', 'loading']
  },
  {
    event: 'loadComplete',
    label: '加载完成',
    description: '模拟加载完成，返回空闲状态',
    disabledStates: ['idle', 'hover', 'pressed', 'disabled']
  }
];

function InteractionPanel({
  currentState,
  onEvent,
  stateLabels
}: InteractionPanelProps) {
  return (
    <div className="interaction-panel">
      <div className="current-state-display">
        <span>当前状态: </span>
        <strong className="state-badge">{stateLabels[currentState]}</strong>
      </div>
      <div className="interaction-buttons">
        {interactionButtons.map((btn) => {
          const isDisabled = btn.disabledStates.includes(currentState);
          return (
            <button
              key={btn.event}
              className={`interaction-btn ${isDisabled ? 'disabled' : ''}`}
              onClick={() => onEvent(btn.event)}
              disabled={isDisabled}
              title={btn.description}
            >
              {btn.label}
            </button>
          );
        })}
      </div>
      <div className="interaction-hint">
        <p>点击按钮触发状态切换，观察动画效果</p>
      </div>
    </div>
  );
}

export default InteractionPanel;
