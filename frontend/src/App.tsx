import { Box, Button, CssBaseline, ThemeProvider, Typography } from '@mui/material';
import { BrowserRouter, Navigate, Outlet, Route, Routes } from 'react-router-dom';
import Notifier from './components/Notifier';
import LoginPage from './features/auth/LoginPage';
import { selectIsSignedIn, useAuthStore } from './store/auth';
import { appTheme } from './theme';

/** Trasy chronione: bez zalogowania przekierowanie na ekran logowania. */
function RequireAuth() {
  const signedIn = useAuthStore(selectIsSignedIn);
  return signedIn ? <Outlet /> : <Navigate to="/login" replace />;
}

function Home() {
  const signOut = useAuthStore((state) => state.signOut);
  return (
    <Box sx={{ p: 4 }}>
      <Typography variant="h1">CRUiU</Typography>
      <Typography variant="body2" sx={{ my: 2 }}>
        Zalogowano do panelu administratora.
      </Typography>
      <Button variant="outlined" onClick={signOut}>
        Wyloguj
      </Button>
    </Box>
  );
}

export default function App() {
  return (
    <ThemeProvider theme={appTheme}>
      <CssBaseline />
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route element={<RequireAuth />}>
            <Route index element={<Home />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
      <Notifier />
    </ThemeProvider>
  );
}
