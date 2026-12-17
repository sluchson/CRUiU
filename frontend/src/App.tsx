import { Box, CssBaseline, ThemeProvider, Typography } from '@mui/material';
import { appTheme } from './theme';

export default function App() {
  return (
    <ThemeProvider theme={appTheme}>
      <CssBaseline />
      <Box sx={{ p: 4 }}>
        <Typography variant="h1">CRUiU</Typography>
        <Typography variant="body2">Centralny Rejestr Urządzeń i Użytkowników</Typography>
      </Box>
    </ThemeProvider>
  );
}
