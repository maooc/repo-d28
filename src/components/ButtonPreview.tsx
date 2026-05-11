import { StateConfig, TransitionConfig, ButtonState } from '../types';
import './ButtonPreview.css';

interface ButtonPreviewProps {
  state: ButtonState;
  config: StateConfig;
  transitionConfig: TransitionConfig;
}

function ButtonPreview({ state, config, transitionConfig }: ButtonPreviewProps) {
  const easingValue = transitionConfig.easing === 'cubic-bezier' && transitionConfig.customEasing
    ? transitionConfig.customEasing
    : transitionConfig.easing;

  const transitionStyle = {
    transition: `all ${transitionConfig.duration}ms ${easingValue}`
  };

  const buttonStyle = {
    backgroundColor: config.backgroundColor,
    color: config.textColor,
    borderColor: config.borderColor,
    boxShadow: config.shadow,
    transform: `scale(${config.scale})`,
    opacity: state === 'disabled' ? 0.6 : 1,
    cursor: state === 'disabled' ? 'not-allowed' : 'pointer',
    ...transitionStyle
  };

  return (
    <div className="button-preview">
      <div className="preview-canvas">
        <button
          className={`preview-button state-${state}`}
          style={buttonStyle}
          disabled={state === 'disabled'}
        >
          {config.showLoadingIcon && (
            <span className="loading-icon">
              <svg
                className="spinner"
                viewBox="0 0 50 50"
                xmlns="http://www.w3.org/2000/svg"
              >
                <circle
                  cx="25"
                  cy="25"
                  r="20"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="5"
                  strokeLinecap="round"
                  strokeDasharray="94.25"
                  strokeDashoffset="23.56"
                />
              </svg>
            </span>
          )}
          <span className="button-text">{config.text}</span>
        </button>
      </div>
      <div className="preview-info">
        <p>当前状态: <strong>{state}</strong></p>
        <p>转场时长: <strong>{transitionConfig.duration}ms</strong></p>
        <p>缓动类型: <strong>{easingValue}</strong></p>
      </div>
    </div>
  );
}

export default ButtonPreview;
