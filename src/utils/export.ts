import { ButtonState, StateConfig, TransitionConfig } from '../types';
import { getTransitionKey } from './stateMachine';

export const exportToCSS = (
  stateConfigs: Record<ButtonState, StateConfig>,
  transitionConfigs: Record<string, TransitionConfig>
): string => {
  const cssLines: string[] = [
    '/**',
    ' * 按钮动画状态机 - CSS 变量配置',
    ' * 生成时间: ' + new Date().toISOString(),
    ' */',
    '',
    ':root {'
  ];

  // 导出所有状态的 CSS 变量
  const states: ButtonState[] = ['idle', 'hover', 'pressed', 'disabled', 'loading'];
  
  states.forEach(state => {
    const config = stateConfigs[state];
    if (!config) return;

    cssLines.push('');
    cssLines.push(`  /* ${state} 状态 */`);
    cssLines.push(`  --btn-${state}-bg: ${config.backgroundColor};`);
    cssLines.push(`  --btn-${state}-text: ${config.textColor};`);
    cssLines.push(`  --btn-${state}-border: ${config.borderColor};`);
    cssLines.push(`  --btn-${state}-shadow: ${config.shadow};`);
    cssLines.push(`  --btn-${state}-scale: ${config.scale};`);
    cssLines.push(`  --btn-${state}-text-content: '${config.text}';`);
    cssLines.push(`  --btn-${state}-loading: ${config.showLoadingIcon ? '1' : '0'};`);
  });

  // 导出转场配置
  cssLines.push('');
  cssLines.push('  /* 转场配置 */');
  
  states.forEach(from => {
    states.forEach(to => {
      if (from !== to) {
        const key = getTransitionKey(from, to);
        const config = transitionConfigs[key];
        if (config) {
          const easingValue = config.easing === 'cubic-bezier' && config.customEasing 
            ? config.customEasing 
            : config.easing;
          cssLines.push(`  --btn-transition-${from}-to-${to}-duration: ${config.duration}ms;`);
          cssLines.push(`  --btn-transition-${from}-to-${to}-easing: ${easingValue};`);
        }
      }
    });
  });

  cssLines.push('}');
  cssLines.push('');

  // 添加使用示例
  cssLines.push('/* 使用示例 */');
  cssLines.push('.button {');
  cssLines.push('  background-color: var(--btn-idle-bg);');
  cssLines.push('  color: var(--btn-idle-text);');
  cssLines.push('  border-color: var(--btn-idle-border);');
  cssLines.push('  box-shadow: var(--btn-idle-shadow);');
  cssLines.push('  transform: scale(var(--btn-idle-scale));');
  cssLines.push('  transition: all var(--btn-transition-idle-to-hover-duration) var(--btn-transition-idle-to-hover-easing);');
  cssLines.push('}');
  cssLines.push('');
  cssLines.push('.button:hover {');
  cssLines.push('  background-color: var(--btn-hover-bg);');
  cssLines.push('  color: var(--btn-hover-text);');
  cssLines.push('  border-color: var(--btn-hover-border);');
  cssLines.push('  box-shadow: var(--btn-hover-shadow);');
  cssLines.push('  transform: scale(var(--btn-hover-scale));');
  cssLines.push('}');

  return cssLines.join('\n');
};

export const exportToJSON = (
  stateConfigs: Record<ButtonState, StateConfig>,
  transitionConfigs: Record<string, TransitionConfig>
): string => {
  const exportData = {
    version: '1.0.0',
    exportedAt: new Date().toISOString(),
    stateConfigs,
    transitionConfigs
  };

  return JSON.stringify(exportData, null, 2);
};

export const downloadFile = (content: string, filename: string, mimeType: string = 'text/plain') => {
  const blob = new Blob([content], { type: mimeType });
  
  const nav = window.navigator as Navigator & { msSaveOrOpenBlob?: (blob: Blob, filename: string) => void };
  
  if (nav.msSaveOrOpenBlob) {
    nav.msSaveOrOpenBlob(blob, filename);
    return;
  }
  
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.style.display = 'none';
  
  document.body.appendChild(link);
  
  requestAnimationFrame(() => {
    link.click();
    
    setTimeout(() => {
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    }, 100);
  });
};

export const exportCSSFile = (
  stateConfigs: Record<ButtonState, StateConfig>,
  transitionConfigs: Record<string, TransitionConfig>
) => {
  const cssContent = exportToCSS(stateConfigs, transitionConfigs);
  downloadFile(cssContent, 'button-styles.css', 'text/css');
};

export const exportJSONFile = (
  stateConfigs: Record<ButtonState, StateConfig>,
  transitionConfigs: Record<string, TransitionConfig>
) => {
  const jsonContent = exportToJSON(stateConfigs, transitionConfigs);
  downloadFile(jsonContent, 'button-config.json', 'application/json');
};
