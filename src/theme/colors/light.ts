import { palette } from './palette';

export const light = {
  divider: {
    default: palette.greyOpacity[100],
  },
  icon: {
    default: palette.greyOpacity[900],
    additional: palette.greyOpacity[500],
    disable: palette.greyOpacity[300],
    white: palette.white,
  },
  text: {
    default: palette.greyOpacity[900],
    additional: palette.greyOpacity[500],
    disable: palette.greyOpacity[300],
    white: palette.white,
  },
  background: {
    canvas: palette.white,
  },
  calendar: {
    selection: palette.grey[900],
    grey: {
      indicator: palette.grey[700],
      soft: palette.grey[700],
      container: palette.grey[100],
      onContainer: palette.grey[900],
      onContainerSub: palette.grey[600],
    },
    green: {
      indicator: palette.green[500],
      soft: palette.green[200],
      container: palette.green[50],
      onContainer: palette.green[800],
      onContainerSub: palette.green[700],
    },
    blue: {
      indicator: palette.blue[400],
      soft: palette.blue[200],
      container: palette.blue[50],
      onContainer: palette.blue[800],
      onContainerSub: palette.blue[700],
    },
    pink: {
      indicator: palette.pink[400],
      soft: palette.pink[200],
      container: palette.pink[50],
      onContainer: palette.pink[800],
      onContainerSub: palette.pink[700],
    },
    yellow: {
      indicator: palette.yellow[500],
      soft: palette.yellow[200],
      container: palette.yellow[50],
      onContainer: palette.yellow[800],
      onContainerSub: palette.yellow[700],
    },
    purple: {
      indicator: palette.purple[400],
      soft: palette.purple[200],
      container: palette.purple[50],
      onContainer: palette.purple[800],
      onContainerSub: palette.purple[700],
    },
  },
  tint: {
    default: palette.apricot[400],
    additional: palette.apricot[300],
    surface: palette.apricot[200],
    surfaceSubtle: palette.apricot[50],
  },
} as const;
