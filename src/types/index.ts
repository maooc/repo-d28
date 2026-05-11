export type ButtonState = 'idle' | 'hover' | 'pressed' | 'disabled' | 'loading';

export type EasingType = 'linear' | 'ease' | 'ease-in' | 'ease-out' | 'ease-in-out' | 'cubic-bezier';

export interface StateConfig {
  backgroundColor: string;
  textColor: string;
  borderColor: string;
  shadow: string;
  scale: number;
  text: string;
  showLoadingIcon: boolean;
}

export interface TransitionConfig {
  duration: number;
  easing: EasingType;
  customEasing?: string;
}

export interface StateTransition {
  id: string;
  from: ButtonState;
  to: ButtonState;
  timestamp: Date;
  transitionConfig: TransitionConfig;
}

export type FSMEvent = 
  | 'hover' 
  | 'leave' 
  | 'press' 
  | 'release' 
  | 'disable' 
  | 'enable' 
  | 'load' 
  | 'loadComplete';

export interface FSMState {
  current: ButtonState;
  transitions: Record<string, Record<FSMEvent, ButtonState>>;
}

export interface ValidationResult {
  isValid: boolean;
  errors: string[];
}

export interface AppState {
  currentState: ButtonState;
  selectedState: ButtonState;
  stateConfigs: Record<ButtonState, StateConfig>;
  transitionConfigs: Record<string, TransitionConfig>;
  transitionHistory: StateTransition[];
}
