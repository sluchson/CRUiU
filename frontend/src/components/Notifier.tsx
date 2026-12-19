import { Alert, Snackbar } from '@mui/material';
import { useNotifications } from '../store/notifications';

/** Wyświetla najstarszy komunikat z kolejki w magazynie stanu Zustand. */
export default function Notifier() {
  const notice = useNotifications((state) => state.notices[0]);
  const dismiss = useNotifications((state) => state.dismiss);

  if (!notice) return null;

  return (
    <Snackbar
      key={notice.id}
      open
      autoHideDuration={notice.tone === 'error' ? 6000 : 3000}
      onClose={(_, reason) => reason !== 'clickaway' && dismiss(notice.id)}
      anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
    >
      <Alert severity={notice.tone} variant="filled" onClose={() => dismiss(notice.id)} sx={{ maxWidth: 480 }}>
        {notice.message}
      </Alert>
    </Snackbar>
  );
}
