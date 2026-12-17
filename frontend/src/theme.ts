import { createTheme } from '@mui/material/styles';
import type {} from '@mui/x-data-grid/themeAugmentation';

/** Paleta: jasne „magazynowe” tło, grafit, łupkowy pasek boczny i morski akcent z logo WEII. */
export const colors = {
  stock: '#F2F4F3',
  surface: '#FFFFFF',
  ink: '#1D2A2E',
  muted: '#5E6B6E',
  line: '#D5DCDA',
  slate: '#17262B',
  slateLine: '#2A3B41',
  teal: '#13777B',
  tealSoft: '#E3F1F0',
  tealLight: '#5FC4C1',
  amber: '#B7791F',
  amberSoft: '#FBF1DF',
  danger: '#B42318',
} as const;

const sans = '"IBM Plex Sans", system-ui, sans-serif';
export const mono = '"IBM Plex Mono", ui-monospace, monospace';

export const appTheme = createTheme({
  palette: {
    mode: 'light',
    primary: { main: colors.teal, contrastText: '#fff' },
    warning: { main: colors.amber },
    error: { main: colors.danger },
    background: { default: colors.stock, paper: colors.surface },
    text: { primary: colors.ink, secondary: colors.muted },
    divider: colors.line,
  },
  shape: { borderRadius: 6 },
  typography: {
    fontFamily: sans,
    h1: { fontSize: '1.75rem', fontWeight: 600, letterSpacing: '-0.01em' },
    h2: { fontSize: '1.125rem', fontWeight: 600 },
    h3: { fontSize: '0.95rem', fontWeight: 600 },
    body2: { color: colors.muted },
    button: { textTransform: 'none', fontWeight: 600 },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: { fontVariantNumeric: 'tabular-nums' },
        '*:focus-visible': { outline: `2px solid ${colors.teal}`, outlineOffset: 2 },
      },
    },
    MuiPaper: {
      defaultProps: { elevation: 0 },
      styleOverrides: { root: { backgroundImage: 'none' }, outlined: { borderColor: colors.line } },
    },
    MuiButton: { defaultProps: { disableElevation: true } },
    MuiTextField: { defaultProps: { size: 'small' } },
    MuiDialog: { styleOverrides: { paper: { borderRadius: 10 } } },
    MuiDataGrid: {
      styleOverrides: {
        root: {
          border: 'none',
          '--DataGrid-containerBackground': colors.stock,
          '& .MuiDataGrid-columnHeaderTitle': { fontWeight: 600, color: colors.muted },
          '& .MuiDataGrid-cell:focus, & .MuiDataGrid-columnHeader:focus': { outline: 'none' },
        },
      },
    },
  },
});
