import { StateTransition, ButtonState } from '../types';
import './TransitionLog.css';

interface TransitionLogProps {
  transitions: StateTransition[];
  stateLabels: Record<ButtonState, string>;
}

function TransitionLog({ transitions, stateLabels }: TransitionLogProps) {
  const formatTimestamp = (date: Date): string => {
    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');
    const seconds = date.getSeconds().toString().padStart(2, '0');
    const milliseconds = date.getMilliseconds().toString().padStart(3, '0');
    return `${hours}:${minutes}:${seconds}.${milliseconds}`;
  };

  const getEasingDisplay = (transition: StateTransition): string => {
    const { easing, customEasing } = transition.transitionConfig;
    if (easing === 'cubic-bezier' && customEasing) {
      return customEasing;
    }
    return easing;
  };

  if (transitions.length === 0) {
    return (
      <div className="transition-log">
        <div className="log-empty">
          <p>暂无状态流转记录</p>
          <p className="hint">在交互模拟区操作以查看状态流转日志</p>
        </div>
      </div>
    );
  }

  return (
    <div className="transition-log">
      <div className="log-header">
        <span className="log-count">最近 {transitions.length} 条记录</span>
      </div>
      <div className="log-list">
        {transitions.map((transition, index) => (
          <div
            key={transition.id}
            className={`log-item ${index === 0 ? 'latest' : ''}`}
          >
            <div className="log-timestamp">
              {formatTimestamp(transition.timestamp)}
            </div>
            <div className="log-content">
              <div className="state-transition-path">
                <span className="state-badge from-state">
                  {stateLabels[transition.from]}
                </span>
                <span className="transition-arrow">→</span>
                <span className="state-badge to-state">
                  {stateLabels[transition.to]}
                </span>
              </div>
              <div className="transition-details">
                <span className="detail-item">
                  时长: <strong>{transition.transitionConfig.duration}ms</strong>
                </span>
                <span className="detail-item">
                  缓动: <strong>{getEasingDisplay(transition)}</strong>
                </span>
              </div>
            </div>
            {index === 0 && (
              <span className="latest-badge">最新</span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export default TransitionLog;
