import { zodResolver } from '@hookform/resolvers/zod';
import { Alert, Box, Button, Stack, Typography } from '@mui/material';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Navigate } from 'react-router-dom';
import { z } from 'zod';
import { login } from '../../api/auth';
import { errorMessage } from '../../api/client';
import FormTextField from '../../components/form/FormTextField';
import { selectIsSignedIn, useAuthStore } from '../../store/auth';
import { colors } from '../../theme';

const loginSchema = z.object({
  email: z.email('Podaj poprawny adres e-mail'),
  password: z.string().min(1, 'Podaj hasło'),
});

type LoginForm = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const signedIn = useAuthStore(selectIsSignedIn);
  const signIn = useAuthStore((state) => state.signIn);
  const [error, setError] = useState<string | null>(null);

  const { control, handleSubmit, formState } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  if (signedIn) return <Navigate to="/" replace />;

  const onSubmit = ({ email, password }: LoginForm) =>
    login(email, password)
      .then(({ accessToken, user }) => signIn(accessToken, user))
      .catch((e: unknown) => setError(errorMessage(e)));

  return (
    <Box sx={{ minHeight: '100vh', display: 'grid', gridTemplateColumns: { xs: '1fr', md: '5fr 6fr' } }}>
      <Box
        sx={{
          display: { xs: 'none', md: 'flex' },
          flexDirection: 'column',
          justifyContent: 'space-between',
          bgcolor: colors.slate,
          color: '#E6EEEC',
          p: 6,
        }}
      >
        <Typography sx={{ fontWeight: 600, fontSize: '1.25rem', letterSpacing: '0.02em' }}>CRUiU</Typography>
        <Box>
          <Typography sx={{ fontSize: '2.5rem', fontWeight: 600, lineHeight: 1.15, maxWidth: 420 }}>
            Każde urządzenie w firmie, z jednym właścicielem i pełną historią.
          </Typography>
          <Typography sx={{ mt: 2, color: '#9DB0AD', maxWidth: 420 }}>
            Ewidencja sprzętu, przydziały do pracowników i stan magazynu w jednym miejscu.
          </Typography>
        </Box>
        <Typography sx={{ fontSize: '0.85rem', color: '#6F8783' }}>Politechnika Rzeszowska, Wydział Elektrotechniki i Informatyki</Typography>
      </Box>

      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', p: 3 }}>
        <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate sx={{ width: '100%', maxWidth: 360 }}>
          <Typography variant="h1">Zaloguj się</Typography>
          <Typography variant="body2" sx={{ mt: 0.5, mb: 3 }}>
            Panel administratora sprzętu.
          </Typography>
          <Stack spacing={2}>
            {error && <Alert severity="error">{error}</Alert>}
            <FormTextField name="email" control={control} label="E-mail" type="email" autoComplete="username" autoFocus />
            <FormTextField name="password" control={control} label="Hasło" type="password" autoComplete="current-password" />
            <Button type="submit" variant="contained" size="large" disabled={formState.isSubmitting}>
              Zaloguj się
            </Button>
          </Stack>
        </Box>
      </Box>
    </Box>
  );
}
