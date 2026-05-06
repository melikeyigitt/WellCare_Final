import React from 'react';
import Svg, { Path, Rect, Circle } from 'react-native-svg';

export function MonotoneHome({ size = 24, color = '#4B3425', style }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={style}>
      <Path d="M3 10L9.17158 3.82842C10.7337 2.26633 13.2663 2.26633 14.8284 3.82843L21 10" stroke={color} strokeWidth="2" strokeLinejoin="round" />
      <Path d="M6 7V14C6 17.3137 8.68629 20 12 20C15.3137 20 18 17.3137 18 14V7" stroke={color} strokeWidth="2" strokeLinejoin="round" />
      <Rect x="10" y="12" width="4" height="4" rx="2" stroke={color} strokeWidth="2" strokeLinejoin="round" />
    </Svg>
  );
}

export function MonotoneChart({ size = 24, color = '#4B3425', style }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={style}>
      <Path d="M21 18V11C21 9.89543 20.1046 9 19 9C17.8954 9 17 9.89543 17 11V18C17 19.1046 17.8954 20 19 20C20.1046 20 21 19.1046 21 18Z" stroke={color} strokeWidth="2" strokeLinejoin="round" />
      <Path d="M7 18V15C7 13.8954 6.10457 13 5 13C3.89543 13 3 13.8954 3 15V18C3 19.1046 3.89543 20 5 20C6.10457 20 7 19.1046 7 18Z" stroke={color} strokeWidth="2" strokeLinejoin="round" />
      <Path d="M14 18V6C14 4.89543 13.1046 4 12 4C10.8954 4 10 4.89543 10 6V18C10 19.1046 10.8954 20 12 20C13.1046 20 14 19.1046 14 18Z" stroke={color} strokeWidth="2" strokeLinejoin="round" />
    </Svg>
  );
}

export function MonotoneFlag({ size = 24, color = '#4B3425', style }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={style}>
      <Path d="M6 21V13M6 13H12L14 15H15C17.2091 15 19 13.2091 19 11C19 8.79086 17.2091 7 15 7H14L12 5H10C7.79086 5 6 6.79086 6 9V13Z" stroke={color} strokeWidth="2" />
    </Svg>
  );
}

export function MonotoneBrain({ size = 24, color = '#4B3425', style }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={style}>
      <Path d="M6 9V6C6 4.34315 7.34315 3 9 3C10.6569 3 12 4.34315 12 6V18C12 19.6569 10.6569 21 9 21C7.34315 21 6 19.6569 6 18V15C4.34315 15 3 13.6569 3 12C3 10.3431 4.34315 9 6 9Z" stroke={color} strokeWidth="2" strokeLinejoin="round" />
      <Path d="M12 6C12 7.65685 10.6569 9 9 9" stroke={color} strokeWidth="2" strokeLinejoin="round" />
      <Path d="M6 15C7.65685 15 9 16.3431 9 18" stroke={color} strokeWidth="2" strokeLinejoin="round" />
      <Path d="M6 9C6 10.6569 7.34315 12 9 12" stroke={color} strokeWidth="2" strokeLinejoin="round" />
      <Path d="M18 9V6C18 4.34315 16.6569 3 15 3C13.3431 3 12 4.34315 12 6V18C12 19.6569 13.3431 21 15 21C16.6569 21 18 19.6569 18 18V15C19.6569 15 21 13.6569 21 12C21 10.3431 19.6569 9 18 9Z" stroke={color} strokeWidth="2" strokeLinejoin="round" />
      <Path d="M12 6C12 7.65685 13.3431 9 15 9" stroke={color} strokeWidth="2" strokeLinejoin="round" />
      <Path d="M18 15C16.3431 15 15 16.3431 15 18" stroke={color} strokeWidth="2" strokeLinejoin="round" />
      <Path d="M18 9C18 10.6569 16.6569 12 15 12" stroke={color} strokeWidth="2" strokeLinejoin="round" />
    </Svg>
  );
}

export function MonotoneUser({ size = 24, color = '#4B3425', style }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={style}>
      <Path d="M5 20C5 19.0807 5.18106 18.1705 5.53284 17.3212C5.88463 16.4719 6.40024 15.7003 7.05025 15.0503C7.70026 14.4002 8.47194 13.8846 9.32122 13.5328C10.1705 13.1811 11.0807 13 12 13C12.9193 13 13.8295 13.1811 14.6788 13.5328C15.5281 13.8846 16.2997 14.4002 16.9497 15.0503C17.5998 15.7003 18.1154 16.4719 18.4672 17.3212C18.8189 18.1705 19 19.0808 19 20" stroke={color} strokeWidth="2" strokeLinejoin="round" />
      <Rect x="8" y="5" width="8" height="8" rx="4" stroke={color} strokeWidth="2" strokeLinejoin="round" />
    </Svg>
  );
}

export function MonotoneSearch({ size = 24, color = '#4B3425', style }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={style}>
      <Circle cx="9" cy="9" r="6" stroke={color} strokeWidth="2" strokeLinejoin="round" />
      <Path d="M13 13L20 20" stroke={color} strokeWidth="2" strokeLinejoin="round" />
    </Svg>
  );
}

export function MonotoneMoon({ size = 24, color = '#4B3425', style }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={style}>
      <Path d="M17.997 5.28898L17.7122 6.24756L18.6636 4.54355L17.997 5.28898ZM17.997 18.711L18.6636 19.4565L17.7122 17.7524L17.997 18.711ZM16 6C16.5964 6 17.1708 6.08671 17.7122 6.24756L18.2818 4.3304C17.5575 4.1152 16.7913 4 16 4V6ZM10 12C10 8.68629 12.6863 6 16 6V4C11.5817 4 8 7.58172 8 12H10ZM16 18C12.6863 18 10 15.3137 10 12H8C8 16.4183 11.5817 20 16 20V18ZM17.7122 17.7524C17.1708 17.9133 16.5964 18 16 18V20C16.7913 20 17.5575 19.8848 18.2818 19.6696L17.7122 17.7524ZM17.3304 17.9656C15.9147 19.2315 14.0483 20 12 20V22C14.5589 22 16.8954 21.0375 18.6636 19.4565L17.3304 17.9656ZM12 20C7.58172 20 4 16.4183 4 12H2C2 17.5228 6.47715 22 12 22V20ZM4 12C4 7.58172 7.58172 4 12 4V2C6.47715 2 2 6.47715 2 12H4ZM12 4C14.0483 4 15.9147 4.76848 17.3304 6.03441L18.6636 4.54355C16.8954 2.96246 14.5589 2 12 2V4Z" fill={color} />
    </Svg>
  );
}

export function MonotoneSleepZzz({ size = 24, color = '#4B3425', style }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={style}>
      <Path d="M2 3H10C11.1046 3 12 3.89543 12 5C12 6.10457 11.1046 7 10 7H5C3.89543 7 3 7.89543 3 9C3 10.1046 3.89543 11 5 11H13" stroke={color} strokeWidth="2" />
      <Path d="M14 11H19.5C20.3284 11 21 11.6716 21 12.5C21 13.3284 20.3284 14 19.5 14H16.5C15.6716 14 15 14.6716 15 15.5C15 16.3284 15.6716 17 16.5 17H22" stroke={color} strokeWidth="2" />
      <Path d="M6 15H10.5C11.3284 15 12 15.6716 12 16.5C12 17.3284 11.3284 18 10.5 18H8.5C7.67157 18 7 18.6716 7 19.5C7 20.3284 7.67157 21 8.5 21H13" stroke={color} strokeWidth="2" />
    </Svg>
  );
}

export function MonotoneSun({ size = 24, color = '#4B3425', style }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={style}>
      <Circle cx="12" cy="12" r="6" stroke={color} strokeWidth="2" />
      <Circle cx="12" cy="3" r="1" fill={color} />
      <Circle cx="12" cy="21" r="1" fill={color} />
      <Circle cx="21" cy="12" r="1" fill={color} />
      <Circle cx="3" cy="12" r="1" fill={color} />
      <Circle cx="18.364" cy="5.636" r="1" fill={color} />
      <Circle cx="5.636" cy="18.364" r="1" fill={color} />
      <Circle cx="5.636" cy="5.636" r="1" fill={color} />
      <Circle cx="18.364" cy="18.364" r="1" fill={color} />
    </Svg>
  );
}

export function MonotoneCalendar({ size = 24, color = '#4B3425', style }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={style}>
      <Rect x="3" y="5" width="18" height="16" rx="3" stroke={color} strokeWidth="2" strokeLinejoin="round" />
      <Path d="M3 10H21" stroke={color} strokeWidth="2" strokeLinejoin="round" />
      <Path d="M8 3V5" stroke={color} strokeWidth="2" strokeLinejoin="round" />
      <Path d="M16 3V5" stroke={color} strokeWidth="2" strokeLinejoin="round" />
    </Svg>
  );
}

export function MonotoneGear({ size = 24, color = '#4B3425', style }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={style}>
      <Circle cx="12" cy="12" r="3" stroke={color} strokeWidth="2" />
      <Path d="M10.29 3.86L10.05 5.09C9.99 5.42 9.77 5.7 9.47 5.85C9.18 6 8.84 6.01 8.54 5.87L7.39 5.34L5.34 7.39L5.87 8.54C6.01 8.84 6 9.18 5.85 9.47C5.7 9.77 5.42 9.99 5.09 10.05L3.86 10.29V13.71L5.09 13.95C5.42 14.01 5.7 14.23 5.85 14.53C6 14.82 6.01 15.16 5.87 15.46L5.34 16.61L7.39 18.66L8.54 18.13C8.84 17.99 9.18 18 9.47 18.15C9.77 18.3 9.99 18.58 10.05 18.91L10.29 20.14H13.71L13.95 18.91C14.01 18.58 14.23 18.3 14.53 18.15C14.82 18 15.16 17.99 15.46 18.13L16.61 18.66L18.66 16.61L18.13 15.46C17.99 15.16 18 14.82 18.15 14.53C18.3 14.23 18.58 14.01 18.91 13.95L20.14 13.71V10.29L18.91 10.05C18.58 9.99 18.3 9.77 18.15 9.47C18 9.18 17.99 8.84 18.13 8.54L18.66 7.39L16.61 5.34L15.46 5.87C15.16 6.01 14.82 6 14.53 5.85C14.23 5.7 14.01 5.42 13.95 5.09L13.71 3.86H10.29Z" stroke={color} strokeWidth="2" strokeLinejoin="round" />
    </Svg>
  );
}

export function MonotoneDocument({ size = 24, color = '#4B3425', style }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={style}>
      <Path d="M6 3H14L20 9V19C20 20.1046 19.1046 21 18 21H6C4.89543 21 4 20.1046 4 19V5C4 3.89543 4.89543 3 6 3Z" stroke={color} strokeWidth="2" strokeLinejoin="round" />
      <Path d="M14 3V9H20" stroke={color} strokeWidth="2" strokeLinejoin="round" />
      <Path d="M8 13H16" stroke={color} strokeWidth="2" strokeLinejoin="round" />
      <Path d="M8 17H13" stroke={color} strokeWidth="2" strokeLinejoin="round" />
    </Svg>
  );
}

export function MonotoneCheckRound({ size = 24, color = '#4B3425', style }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={style}>
      <Circle cx="12" cy="12" r="9" stroke={color} strokeWidth="2" />
      <Path d="M8 12L11 15L16 9" stroke={color} strokeWidth="2" strokeLinejoin="round" />
    </Svg>
  );
}

export function MonotoneChat({ size = 24, color = '#4B3425', style }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={style}>
      <Path d="M12 21C16.9706 21 21 16.9706 21 12C21 7.02944 16.9706 3 12 3C7.02944 3 3 7.02944 3 12C3 13.6569 3.41054 15.2169 4.13878 16.5832L3 21L7.41682 19.8612C8.78314 20.5895 10.3431 21 12 21Z" stroke={color} strokeWidth="2" strokeLinejoin="round" />
    </Svg>
  );
}

export function MonotoneWarning({ size = 24, color = '#4B3425', style }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={style}>
      <Path d="M12 8V13" stroke={color} strokeWidth="2" strokeLinejoin="round" />
      <Path d="M12 16V16.5" stroke={color} strokeWidth="2" strokeLinejoin="round" />
      <Path d="M10.268 3L2.268 18C1.614 19.134 2.448 20.5 3.756 20.5H20.244C21.552 20.5 22.386 19.134 21.732 18L13.732 3C13.078 1.866 11.078 1.866 10.268 3Z" stroke={color} strokeWidth="2" strokeLinejoin="round" />
    </Svg>
  );
}

export function SolidClock({ size = 24, color = '#4B3425', style }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={style}>
      <Circle cx="12" cy="12" r="9" stroke={color} strokeWidth="2" />
      <Path d="M12 7V12L15 15" stroke={color} strokeWidth="2" strokeLinejoin="round" />
    </Svg>
  );
}

export function MonotoneTrash({ size = 24, color = '#4B3425', style }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={style}>
      <Path d="M4 7H20" stroke={color} strokeWidth="2" strokeLinejoin="round" />
      <Path d="M10 11V17" stroke={color} strokeWidth="2" strokeLinejoin="round" />
      <Path d="M14 11V17" stroke={color} strokeWidth="2" strokeLinejoin="round" />
      <Path d="M5 7L6 19C6 20.1046 6.89543 21 8 21H16C17.1046 21 18 20.1046 18 19L19 7" stroke={color} strokeWidth="2" strokeLinejoin="round" />
      <Path d="M9 7V4C9 3.44772 9.44772 3 10 3H14C14.5523 3 15 3.44772 15 4V7" stroke={color} strokeWidth="2" strokeLinejoin="round" />
    </Svg>
  );
}

export function MonotoneEmail({ size = 24, color = '#4B3425', style }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={style}>
      <Rect x="3" y="5" width="18" height="14" rx="3" stroke={color} strokeWidth="2" strokeLinejoin="round" />
      <Path d="M3 8L12 13L21 8" stroke={color} strokeWidth="2" strokeLinejoin="round" />
    </Svg>
  );
}

export function MonotoneMobileHealth({ size = 24, color = '#4B3425', style }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={style}>
      <Rect x="6" y="2" width="12" height="20" rx="2" stroke={color} strokeWidth="2" strokeLinejoin="round" />
      <Path d="M12 9V15" stroke={color} strokeWidth="2" strokeLinejoin="round" />
      <Path d="M9 12H15" stroke={color} strokeWidth="2" strokeLinejoin="round" />
    </Svg>
  );
}
