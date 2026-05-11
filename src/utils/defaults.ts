import { ButtonState, StateConfig, TransitionConfig } from '../types';

export const defaultStateConfigs: Record<ButtonState, StateConfig> = {
  idle: {
    backgroundColor: '#3b82f6',
    textColor: '#ffffff',
    borderColor: '#3b82f6',
    shadow: 'none',
    scale: 1,
    text: 'Click Me',
    showLoadingIcon: false
  },
  hover: {
    backgroundColor: '#2563eb',
    textColor: '#ffffff',
    borderColor: '#2563eb',
    shadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
    scale: 1.05,
    text: 'Hovering',
    showLoadingIcon: false
  },
  pressed: {
    backgroundColor: '#1d4ed8',
    textColor: '#ffffff',
    borderColor: '#1d4ed8',
    shadow: '0 2px 4px -1px rgba(0, 0, 0, 0.1), 0 1px 2px -1px rgba(0, 0, 0, 0.06)',
    scale: 0.95,
    text: 'Pressed',
    showLoadingIcon: false
  },
  disabled: {
    backgroundColor: '#d1d5db',
    textColor: '#6b7280',
    borderColor: '#d1d5db',
    shadow: 'none',
    scale: 1,
    text: 'Disabled',
    showLoadingIcon: false
  },
  loading: {
    backgroundColor: '#3b82f6',
    textColor: '#ffffff',
    borderColor: '#3b82f6',
    shadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
    scale: 1,
    text: 'Loading...',
    showLoadingIcon: true
  }
};

export const defaultTransitionConfig: TransitionConfig = {
  duration: 200,
  easing: 'ease-out'
};

export const generateDefaultTransitionConfigs = (): Record<string, TransitionConfig> => {
  const configs: Record<string, TransitionConfig> = {};
  const states: ButtonState[] = ['idle', 'hover', 'pressed', 'disabled', 'loading'];
  
  states.forEach(from => {
    states.forEach(to => {
      if (from !== to) {
        const key = `${from}→${to}`;
        configs[key] = { ...defaultTransitionConfig };
      }
    });
  });
  
  return configs;
};

export const validateStateConfig = (config: Partial<StateConfig>): string[] => {
  const errors: string[] = [];
  
  if (!config.backgroundColor) {
    errors.push('缺少背景颜色配置');
  }
  if (!config.textColor) {
    errors.push('缺少文字颜色配置');
  }
  if (!config.text || config.text.trim() === '') {
    errors.push('缺少文字内容配置');
  }
  if (config.scale === undefined || config.scale < 0) {
    errors.push('缩放值配置无效');
  }
  
  return errors;
};

export const allButtonStates: ButtonState[] = ['idle', 'hover', 'pressed', 'disabled', 'loading'];

export const stateLabels: Record<ButtonState, string> = {
  idle: '空闲',
  hover: '悬停',
  pressed: '按下',
  disabled: '禁用',
  loading: '加载中'
};

export const eventLabels: Record<string, string> = {
  hover: '悬停',
  leave: '离开',
  press: '按下',
  release: '释放',
  disable: '禁用',
  enable: '启用',
  load: '加载',
  loadComplete: '加载完成'
};
