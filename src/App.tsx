import { useState, useCallback } from 'react';
import { 
  ButtonState, 
  FSMEvent, 
  StateConfig, 
  TransitionConfig, 
  StateTransition 
} from './types';
import { 
  createStateMachine, 
  createTransition, 
  getTransitionKey 
} from './utils/stateMachine';
import { 
  defaultStateConfigs, 
  generateDefaultTransitionConfigs, 
  validateStateConfig, 
  allButtonStates, 
  stateLabels 
} from './utils/defaults';
import { exportCSSFile, exportJSONFile } from './utils/export';
import StateList from './components/StateList';
import ButtonPreview from './components/ButtonPreview';
import InteractionPanel from './components/InteractionPanel';
import ConfigPanel from './components/ConfigPanel';
import TransitionLog from './components/TransitionLog';
import './App.css';

function App() {
  const stateMachine = createStateMachine();
  
  const [currentState, setCurrentState] = useState<ButtonState>('idle');
  const [prevState, setPrevState] = useState<ButtonState>('idle');
  const [selectedState, setSelectedState] = useState<ButtonState>('idle');
  const [stateConfigs, setStateConfigs] = useState<Record<ButtonState, StateConfig>>(
    () => ({ ...defaultStateConfigs })
  );
  const [transitionConfigs, setTransitionConfigs] = useState<Record<string, TransitionConfig>>(
    () => generateDefaultTransitionConfigs()
  );
  const [transitionHistory, setTransitionHistory] = useState<StateTransition[]>([]);

  const handleEvent = useCallback((event: FSMEvent) => {
    const newState = stateMachine.transition(currentState, event);
    
    if (newState !== currentState) {
      const transitionKey = getTransitionKey(currentState, newState);
      const transitionConfig = transitionConfigs[transitionKey] || {
        duration: 200,
        easing: 'ease-out'
      };
      
      const newTransition = createTransition(currentState, newState, transitionConfig);
      
      setTransitionHistory(prev => {
        const updated = [newTransition, ...prev];
        return updated.slice(0, 10);
      });
      
      setPrevState(currentState);
      setCurrentState(newState);
    }
  }, [currentState, transitionConfigs, stateMachine]);

  const updateStateConfig = useCallback((state: ButtonState, updates: Partial<StateConfig>) => {
    setStateConfigs(prev => ({
      ...prev,
      [state]: {
        ...prev[state],
        ...updates
      }
    }));
  }, []);

  const updateTransitionConfig = useCallback((key: string, updates: Partial<TransitionConfig>) => {
    setTransitionConfigs(prev => ({
      ...prev,
      [key]: {
        ...prev[key],
        ...updates
      }
    }));
  }, []);

  const getCurrentTransitionConfig = (): TransitionConfig => {
    if (prevState === currentState) {
      return { duration: 200, easing: 'ease-out' };
    }
    const key = getTransitionKey(prevState, currentState);
    return transitionConfigs[key] || { duration: 200, easing: 'ease-out' };
  };

  const handleExportCSS = useCallback(() => {
    exportCSSFile(stateConfigs, transitionConfigs);
  }, [stateConfigs, transitionConfigs]);

  const handleExportJSON = useCallback(() => {
    exportJSONFile(stateConfigs, transitionConfigs);
  }, [stateConfigs, transitionConfigs]);

  const getValidationErrors = (state: ButtonState): string[] => {
    return validateStateConfig(stateConfigs[state]);
  };

  const currentConfig = stateConfigs[currentState];
  const currentTransitionConfig = getCurrentTransitionConfig();

  return (
    <div className="app">
      <header className="app-header">
        <h1>动画状态机调试器</h1>
        <div className="export-buttons">
          <button className="export-btn" onClick={handleExportCSS}>
            导出 CSS 变量
          </button>
          <button className="export-btn" onClick={handleExportJSON}>
            导出 JSON 配置
          </button>
        </div>
      </header>

      <div className="app-content">
        <aside className="sidebar-left">
          <StateList
            states={allButtonStates}
            currentState={currentState}
            selectedState={selectedState}
            stateLabels={stateLabels}
            onSelectState={setSelectedState}
            getValidationErrors={getValidationErrors}
          />
        </aside>

        <main className="main-content">
          <div className="preview-section">
            <h2>按钮预览</h2>
            <ButtonPreview
              state={currentState}
              config={currentConfig}
              transitionConfig={currentTransitionConfig}
            />
          </div>

          <div className="interaction-section">
            <h2>交互模拟区</h2>
            <InteractionPanel
              currentState={currentState}
              onEvent={handleEvent}
              stateLabels={stateLabels}
            />
          </div>

          <div className="log-section">
            <h2>状态流转日志</h2>
            <TransitionLog 
              transitions={transitionHistory}
              stateLabels={stateLabels}
            />
          </div>
        </main>

        <aside className="sidebar-right">
          <ConfigPanel
            selectedState={selectedState}
            config={stateConfigs[selectedState]}
            transitionConfigs={transitionConfigs}
            onUpdateConfig={(updates) => updateStateConfig(selectedState, updates)}
            onUpdateTransitionConfig={updateTransitionConfig}
            stateLabels={stateLabels}
            allButtonStates={allButtonStates}
          />
        </aside>
      </div>
    </div>
  );
}

export default App;
