export type IconName =
  | 'water' | 'electricity' | 'bathroom' | 'shade' | 'parking' | 'road_access'
  | 'dunum' | 'persons' | 'pin' | 'calendar' | 'search' | 'filter'
  | 'check' | 'x' | 'arrow-back' | 'arrow-fwd' | 'whatsapp'
  | 'menu' | 'plus' | 'list' | 'map' | 'grid' | 'clock'
  | 'phone' | 'logout' | 'globe' | 'camera' | 'chevron-down';

interface IconProps {
  name: IconName;
  size?: number;
  className?: string;
  strokeWidth?: number;
  style?: React.CSSProperties;
}

export default function Icon({ name, size = 20, className = '', strokeWidth = 1.5, style }: IconProps) {
  const props = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    className,
    style,
  };

  switch (name) {
    case 'water':
      return <svg {...props}><path d="M12 3 C 8 9, 6 13, 6 16 a 6 6 0 0 0 12 0 c 0 -3 -2 -7 -6 -13 z"/><path d="M9 16 a 3 3 0 0 0 3 3" opacity="0.5"/></svg>;
    case 'electricity':
      return <svg {...props}><path d="M13 2 L 5 14 H 11 L 9 22 L 19 9 H 13 Z"/></svg>;
    case 'bathroom':
      return <svg {...props}><circle cx="12" cy="6" r="2"/><path d="M6 21 v -6 a 2 2 0 0 1 2 -2 h 8 a 2 2 0 0 1 2 2 v 6"/><path d="M9 13 v -2 a 3 3 0 0 1 6 0 v 2"/></svg>;
    case 'shade':
      return <svg {...props}><path d="M3 12 a 9 5 0 0 1 18 0 z"/><path d="M12 12 v 9"/><path d="M10 21 h 4"/><path d="M12 3 v 1"/></svg>;
    case 'parking':
      return <svg {...props}><rect x="4" y="4" width="16" height="16" rx="3"/><path d="M9 17 V 7 h 3.5 a 2.5 2.5 0 0 1 0 5 H 9"/></svg>;
    case 'road_access':
      return <svg {...props}><path d="M5 21 L 9 3"/><path d="M19 21 L 15 3"/><path d="M11 6 v 1.5"/><path d="M11.5 11 v 1.5"/><path d="M12 16 v 1.5"/></svg>;
    case 'dunum':
      return <svg {...props}><rect x="3.5" y="3.5" width="17" height="17" rx="1"/><path d="M3.5 9 H 20.5 M 3.5 15 H 20.5 M 9 3.5 V 20.5 M 15 3.5 V 20.5" opacity="0.4"/></svg>;
    case 'persons':
      return <svg {...props}><circle cx="9" cy="8" r="3"/><path d="M3 21 v -2 a 4 4 0 0 1 4 -4 h 4 a 4 4 0 0 1 4 4 v 2"/><circle cx="17" cy="9" r="2.5"/><path d="M15 21 v -1 a 3 3 0 0 1 3 -3 h 1 a 2 2 0 0 1 2 2 v 2"/></svg>;
    case 'pin':
      return <svg {...props}><path d="M12 22 s 7 -7 7 -12 a 7 7 0 0 0 -14 0 c 0 5 7 12 7 12 z"/><circle cx="12" cy="10" r="2.5"/></svg>;
    case 'calendar':
      return <svg {...props}><rect x="3.5" y="5" width="17" height="16" rx="2"/><path d="M3.5 10 H 20.5"/><path d="M8 3 V 7 M 16 3 V 7"/></svg>;
    case 'search':
      return <svg {...props}><circle cx="11" cy="11" r="6.5"/><path d="m 16 16 4 4"/></svg>;
    case 'filter':
      return <svg {...props}><path d="M3 5 H 21 L 14 13 V 20 L 10 18 V 13 Z"/></svg>;
    case 'check':
      return <svg {...props} strokeWidth={strokeWidth || 2}><path d="m 5 12 5 5 9 -11"/></svg>;
    case 'x':
      return <svg {...props} strokeWidth={strokeWidth || 2}><path d="m 6 6 12 12 M 6 18 12 12 18 6"/></svg>;
    case 'arrow-back':
      return <svg {...props}><path d="M15 5 L 8 12 L 15 19"/><path d="M8 12 H 21" opacity="0.7"/></svg>;
    case 'arrow-fwd':
      return <svg {...props}><path d="M9 5 L 16 12 L 9 19"/><path d="M16 12 H 3" opacity="0.7"/></svg>;
    case 'whatsapp':
      return <svg {...props}><path d="M3 21 l 1.5 -5 a 8 8 0 1 1 3.5 3.5 z"/><path d="M9 10 c 0 3 2 5 5 5 l 1.5 -1.5 -2 -1 -1.5 1 c -1 -.5 -2 -1.5 -2.5 -2.5 l 1 -1.5 -1 -2 z" fill="currentColor" stroke="none"/></svg>;
    case 'menu':
      return <svg {...props}><path d="M4 7 H 20 M 4 12 H 20 M 4 17 H 20"/></svg>;
    case 'plus':
      return <svg {...props} strokeWidth={strokeWidth || 2}><path d="M12 5 V 19 M 5 12 H 19"/></svg>;
    case 'list':
      return <svg {...props}><path d="M4 6 H 20 M 4 12 H 20 M 4 18 H 20"/></svg>;
    case 'map':
      return <svg {...props}><path d="M3 6 L 9 4 L 15 6 L 21 4 V 18 L 15 20 L 9 18 L 3 20 Z"/><path d="M9 4 V 18 M 15 6 V 20" opacity="0.5"/></svg>;
    case 'grid':
      return <svg {...props}><rect x="4" y="4" width="7" height="7" rx="1"/><rect x="13" y="4" width="7" height="7" rx="1"/><rect x="4" y="13" width="7" height="7" rx="1"/><rect x="13" y="13" width="7" height="7" rx="1"/></svg>;
    case 'clock':
      return <svg {...props}><circle cx="12" cy="12" r="8.5"/><path d="M12 7 V 12 L 15 14"/></svg>;
    case 'phone':
      return <svg {...props}><path d="M5 4 h 4 l 2 5 -2.5 1.5 a 11 11 0 0 0 5 5 L 15 13 l 5 2 v 4 a 1 1 0 0 1 -1 1 a 16 16 0 0 1 -15 -15 a 1 1 0 0 1 1 -1 z"/></svg>;
    case 'logout':
      return <svg {...props}><path d="M14 4 H 5 a 1 1 0 0 0 -1 1 v 14 a 1 1 0 0 0 1 1 h 9"/><path d="M11 12 H 21 M 17 8 L 21 12 L 17 16"/></svg>;
    case 'globe':
      return <svg {...props}><circle cx="12" cy="12" r="8.5"/><path d="M3.5 12 H 20.5 M 12 3.5 a 12 12 0 0 1 0 17 a 12 12 0 0 1 0 -17"/></svg>;
    case 'camera':
      return <svg {...props}><path d="M3 8 a 1 1 0 0 1 1 -1 h 3 l 2 -3 h 6 l 2 3 h 3 a 1 1 0 0 1 1 1 v 10 a 1 1 0 0 1 -1 1 H 4 a 1 1 0 0 1 -1 -1 z"/><circle cx="12" cy="13" r="4"/></svg>;
    case 'chevron-down':
      return <svg {...props}><path d="M6 9 L 12 15 L 18 9"/></svg>;
    default:
      return null;
  }
}
