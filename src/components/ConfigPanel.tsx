import { useState } from 'react';
import { 
  ButtonState, 
  StateConfig, 
  TransitionConfig, 
  EasingType 
} from '../types';
import { getTransitionKey } from '../utils/stateMachine';
import './ConfigPanel.css';

interface ConfigPanelProps {
  selectedState: ButtonState;
  config: StateConfig;
  transitionConfigs: Record<string, TransitionConfig>;
  onUpdateConfig: (updates: Partial<StateConfig>) => void;
  onUpdateTransitionConfig: (key: string, updates: Partial<TransitionConfig>) => void;
  stateLabels: Record<ButtonState, string>;
  allButtonStates: ButtonState[];
}

const easingOptions: { value: EasingType; label: string }[] = [
  { value: 'linear', label: '线性 (linear)' },
  { value: 'ease', label: '默认 (ease)' },
  { value: 'ease-in', label: '缓入 (ease-in)' },
  { value: 'ease-out', label: '缓出 (ease-out)' },
  { value: 'ease-in-out', label: '缓入缓出 (ease-in-out)' },
  { value: 'cubic-bezier', label: '自定义贝塞尔曲线' }
];

function ConfigPanel({
  selectedState,
  config,
  transitionConfigs,
  onUpdateConfig,
  onUpdateTransitionConfig,
  stateLabels,
  allButtonStates
}: ConfigPanelProps) {
  const [activeTab, setActiveTab] = useState<'state' | 'transition'>('state');
  const [selectedFromState, setSelectedFromState] = useState<ButtonState>('idle');
  const [selectedToState, setSelectedToState] = useState<ButtonState>('hover');

  const handleColorChange = (property: keyof StateConfig, value: string) => {
    onUpdateConfig({ [property]: value });
  };

  const handleTextChange = (value: string) => {
    onUpdateConfig({ text: value });
  };

  const handleScaleChange = (value: number) => {
    onUpdateConfig({ scale: value });
  };

  const handleShadowChange = (value: string) => {
    onUpdateConfig({ shadow: value });
  };

  const handleLoadingIconChange = (value: boolean) => {
    onUpdateConfig({ showLoadingIcon: value });
  };

  const transitionKey = getTransitionKey(selectedFromState, selectedToState);
  const transitionConfig = transitionConfigs[transitionKey] || {
    duration: 200,
    easing: 'ease-out' as EasingType
  };

  const handleTransitionDurationChange = (value: number) => {
    onUpdateTransitionConfig(transitionKey, { duration: value });
  };

  const handleEasingChange = (value: EasingType) => {
    onUpdateTransitionConfig(transitionKey, { easing: value });
  };

  const handleCustomEasingChange = (value: string) => {
    onUpdateTransitionConfig(transitionKey, { customEasing: value });
  };

  return (
    <div className="config-panel">
      <h2>配置面板</h2>
      <div className="config-tabs">
        <button
          className={`tab-btn ${activeTab === 'state' ? 'active' : ''}`}
          onClick={() => setActiveTab('state')}
        >
          状态配置
        </button>
        <button
          className={`tab-btn ${activeTab === 'transition' ? 'active' : ''}`}
          onClick={() => setActiveTab('transition')}
        >
          转场配置
        </button>
      </div>

      {activeTab === 'state' && (
        <div className="state-config">
          <div className="config-section">
            <h3>当前状态: {stateLabels[selectedState]}</h3>
            
            <div className="config-group">
              <label>背景颜色</label>
              <div className="color-input-wrapper">
                <input
                  type="color"
                  value={config.backgroundColor}
                  onChange={(e) => handleColorChange('backgroundColor', e.target.value)}
                />
                <input
                  type="text"
                  value={config.backgroundColor}
                  onChange={(e) => handleColorChange('backgroundColor', e.target.value)}
                />
              </div>
            </div>

            <div className="config-group">
              <label>文字颜色</label>
              <div className="color-input-wrapper">
                <input
                  type="color"
                  value={config.textColor}
                  onChange={(e) => handleColorChange('textColor', e.target.value)}
                />
                <input
                  type="text"
                  value={config.textColor}
                  onChange={(e) => handleColorChange('textColor', e.target.value)}
                />
              </div>
            </div>

            <div className="config-group">
              <label>边框颜色</label>
              <div className="color-input-wrapper">
                <input
                  type="color"
                  value={config.borderColor}
                  onChange={(e) => handleColorChange('borderColor', e.target.value)}
                />
                <input
                  type="text"
                  value={config.borderColor}
                  onChange={(e) => handleColorChange('borderColor', e.target.value)}
                />
              </div>
            </div>

            <div className="config-group">
              <label>阴影效果</label>
              <textarea
                value={config.shadow}
                onChange={(e) => handleShadowChange(e.target.value)}
                placeholder="例如: 0 4px 6px -1px rgba(0, 0, 0, 0.1)"
                rows={2}
              />
            </div>

            <div className="config-group">
              <label>缩放: {config.scale.toFixed(2)}</label>
              <input
                type="range"
                min="0.5"
                max="1.5"
                step="0.01"
                value={config.scale}
                onChange={(e) => handleScaleChange(parseFloat(e.target.value))}
              />
              <span className="scale-value">{config.scale.toFixed(2)}</span>
            </div>

            <div className="config-group">
              <label>按钮文字</label>
              <input
                type="text"
                value={config.text}
                onChange={(e) => handleTextChange(e.target.value)}
                placeholder="按钮文字"
              />
            </div>

            <div className="config-group checkbox-group">
              <label>
                <input
                  type="checkbox"
                  checked={config.showLoadingIcon}
                  onChange={(e) => handleLoadingIconChange(e.target.checked)}
                />
                显示加载图标
              </label>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'transition' && (
        <div className="transition-config">
          <div className="config-section">
            <div className="transition-selector">
              <div className="config-group">
                <label>从状态</label>
                <select
                  value={selectedFromState}
                  onChange={(e) => setSelectedFromState(e.target.value as ButtonState)}
                >
                  {allButtonStates.map((state) => (
                    <option key={state} value={state}>
                      {stateLabels[state]}
                    </option>
                  ))}
                </select>
              </div>
              <span className="transition-arrow">→</span>
              <div className="config-group">
                <label>到状态</label>
                <select
                  value={selectedToState}
                  onChange={(e) => setSelectedToState(e.target.value as ButtonState)}
                >
                  {allButtonStates
                    .filter((s) => s !== selectedFromState)
                    .map((state) => (
                      <option key={state} value={state}>
                        {stateLabels[state]}
                      </option>
                    ))}
                </select>
              </div>
            </div>

            <div className="config-group">
              <label>转场时长 (ms): {transitionConfig.duration}</label>
              <input
                type="range"
                min="0"
                max="1000"
                step="50"
                value={transitionConfig.duration}
                onChange={(e) => handleTransitionDurationChange(parseInt(e.target.value))}
              />
              <span className="duration-value">{transitionConfig.duration}ms</span>
            </div>

            <div className="config-group">
              <label>缓动类型</label>
              <select
                value={transitionConfig.easing}
                onChange={(e) => handleEasingChange(e.target.value as EasingType)}
              >
                {easingOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            {transitionConfig.easing === 'cubic-bezier' && (
              <div className="config-group">
                <label>自定义贝塞尔曲线</label>
                <input
                  type="text"
                  value={transitionConfig.customEasing || 'cubic-bezier(0.4, 0, 0.2, 1)'}
                  onChange={(e) => handleCustomEasingChange(e.target.value)}
                  placeholder="cubic-bezier(0.4, 0, 0.2, 1)"
                />
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default ConfigPanel;
