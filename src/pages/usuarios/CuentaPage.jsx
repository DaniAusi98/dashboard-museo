import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  IconButton,
  InputAdornment,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import VisibilityOffOutlinedIcon from '@mui/icons-material/VisibilityOffOutlined';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined';
import KeyOutlinedIcon from '@mui/icons-material/KeyOutlined';

import { useAuth } from '../../auth/AuthContext';

export default function CuentaPage({ action }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [passwordInfoVisible, setPasswordInfoVisible] = useState(false);

  if (action) {
    const actionLabel =
      action === 'email' ? 'Cambiar correo electrónico' : 'Cambiar contraseña';

    return (
      <Box sx={{ width: '100%', maxWidth: 760, mx: 'auto' }}>
        <Typography variant="h4" component="h1" gutterBottom>
          {actionLabel}
        </Typography>
        <Alert severity="info" sx={{ mb: 2 }}>
          Esta opción estará disponible próximamente.
        </Alert>
        <Button startIcon={<ArrowBackIcon />} onClick={() => navigate('/mi-cuenta')}>
          Volver a mi cuenta
        </Button>
      </Box>
    );
  }

  const email = user?.email ?? user?.Email ?? '';

  return (
    <Box sx={{ width: '100%', maxWidth: 760, mx: 'auto' }}>
      <Typography variant="h4" component="h1" gutterBottom>
        Mi cuenta
      </Typography>
      <Typography color="text.secondary" sx={{ mb: 3 }}>
        Consultá tus datos de acceso y administrá la seguridad de tu cuenta.
      </Typography>

      <Card variant="outlined">
        <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
          <Stack spacing={3}>
            <Box component="section">
              <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 2 }}>
                <EmailOutlinedIcon color="action" />
                <Typography variant="h6" component="h2">
                  Correo electrónico
                </Typography>
              </Stack>
              <TextField
                fullWidth
                label="Correo de acceso"
                value={email}
                disabled
                slotProps={{ htmlInput: { readOnly: true } }}
              />
              <Button
                variant="outlined"
                sx={{ mt: 2 }}
                onClick={() => navigate('/mi-cuenta/cambiar-email')}
              >
                Cambiar correo electrónico
              </Button>
            </Box>

            <Box component="section">
              <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 2 }}>
                <KeyOutlinedIcon color="action" />
                <Typography variant="h6" component="h2">
                  Contraseña
                </Typography>
              </Stack>
              <TextField
                fullWidth
                label="Contraseña actual"
                type={passwordInfoVisible ? 'text' : 'password'}
                value={
                  passwordInfoVisible
                    ? 'No disponible por seguridad'
                    : '••••••••••••'
                }
                disabled
                slotProps={{
                  htmlInput: { readOnly: true },
                  input: {
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          aria-label={
                            passwordInfoVisible
                              ? 'Ocultar información de contraseña'
                              : 'Mostrar información de contraseña'
                          }
                          onClick={() =>
                            setPasswordInfoVisible((visible) => !visible)
                          }
                          edge="end"
                        >
                          {passwordInfoVisible ? (
                            <VisibilityOffOutlinedIcon />
                          ) : (
                            <VisibilityOutlinedIcon />
                          )}
                        </IconButton>
                      </InputAdornment>
                    ),
                  },
                }}
              />
              <Typography
                variant="body2"
                color="text.secondary"
                sx={{ mt: 1 }}
              >
                Por seguridad, la contraseña actual no se puede consultar.
              </Typography>
              <Button
                variant="outlined"
                sx={{ mt: 2 }}
                onClick={() => navigate('/mi-cuenta/cambiar-contraseña')}
              >
                Cambiar contraseña
              </Button>
            </Box>
          </Stack>
        </CardContent>
      </Card>
    </Box>
  );
}
