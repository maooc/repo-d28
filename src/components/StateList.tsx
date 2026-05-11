import { ButtonState } from '../types';
import './StateList.css';

interface StateListProps {
  states: ButtonState[];
  currentState: ButtonState;
  selectedState: ButtonState;
  stateLabels: Record<ButtonState, string>;
  onSelectState: (state: ButtonState) => void;
  getValidationErrors: (state: ButtonState) => string[];
}

function StateList({
  states,
  currentState,
  selectedState,
  stateLabels,
  onSelectState,
  getValidationErrors
}: StateListProps) {
  return (
    <div className="state-list">
      <h2>状态列表</h2>
      <ul>
        {states.map((state) => {
          const errors = getValidationErrors(state);
          const hasErrors = errors.length > 0;
          const isSelected = selectedState === state;
          const isCurrent = currentState === state;

          return (
            <li
              key={state}
              className={`state-item ${isSelected ? 'selected' : ''} ${isCurrent ? 'current' : ''} ${hasErrors ? 'has-errors' : ''}`}
              onClick={() => onSelectState(state)}
            >
              <div className="state-header">
                <span className="state-name">{stateLabels[state]}</span>
                {isCurrent && <span className="current-badge">当前</span>}
              </div>
              {hasErrors && (
                <div className="state-errors">
                  <span className="error-icon">⚠️</span>
                  <ul>
                    {errors.map((error, index) => (
                      <li key={index}>{error}</li>
                    ))}
                  </ul>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export default StateList;
