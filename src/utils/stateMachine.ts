import { ButtonState, FSMEvent, TransitionConfig, StateTransition } from '../types';

export const createStateMachine = () => {
  const transitions: Record<ButtonState, Record<FSMEvent, ButtonState>> = {
    idle: {
      hover: 'hover',
      leave: 'idle',
      press: 'pressed',
      release: 'idle',
      disable: 'disabled',
      enable: 'idle',
      load: 'loading',
      loadComplete: 'idle'
    },
    hover: {
      hover: 'hover',
      leave: 'idle',
      press: 'pressed',
      release: 'hover',
      disable: 'disabled',
      enable: 'hover',
      load: 'loading',
      loadComplete: 'hover'
    },
    pressed: {
      hover: 'pressed',
      leave: 'idle',
      press: 'pressed',
      release: 'hover',
      disable: 'disabled',
      enable: 'pressed',
      load: 'loading',
      loadComplete: 'pressed'
    },
    disabled: {
      hover: 'disabled',
      leave: 'disabled',
      press: 'disabled',
      release: 'disabled',
      disable: 'disabled',
      enable: 'idle',
      load: 'disabled',
      loadComplete: 'disabled'
    },
    loading: {
      hover: 'loading',
      leave: 'loading',
      press: 'loading',
      release: 'loading',
      disable: 'disabled',
      enable: 'loading',
      load: 'loading',
      loadComplete: 'idle'
    }
  };

  const transition = (
    currentState: ButtonState,
    event: FSMEvent
  ): ButtonState => {
    return transitions[currentState][event] || currentState;
  };

  return { transitions, transition };
};

export const createTransition = (
  from: ButtonState,
  to: ButtonState,
  transitionConfig: TransitionConfig
): StateTransition => {
  return {
    id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    from,
    to,
    timestamp: new Date(),
    transitionConfig
  };
};

export const getTransitionKey = (from: ButtonState, to: ButtonState): string => {
  return `${from}→${to}`;
};

export const parseTransitionKey = (key: string): { from: ButtonState; to: ButtonState } | null => {
  const match = key.match(/^(\w+)→(\w+)$/);
  if (match) {
    const from = match[1] as ButtonState;
    const to = match[2] as ButtonState;
    const validStates: ButtonState[] = ['idle', 'hover', 'pressed', 'disabled', 'loading'];
    if (validStates.includes(from) && validStates.includes(to)) {
      return { from, to };
    }
  }
  return null;
};
