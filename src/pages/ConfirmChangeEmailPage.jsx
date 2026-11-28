import { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { API_URL } from '../services/api';
import { Box, Button, CircularProgress, Typography } from '@mui/material';

export default function ConfirmChangeEmailPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [status, setStatus] = useState('verifying');
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    let cancelled = false;
    let redirectTimeout;

    const confirmChangeEmail = async () => {
      const userId = searchParams.get('userId');
      const nuevoEmail = searchParams.get('email');
      const token = searchParams.get('token');

      if (!userId || !nuevoEmail || !token) {
        setStatus('error');
        setErrorMessage(
          'El enlace de confirmación está incompleto o es inválido.'
        );
        return;
      }

      try {
        const response = await fetch(
          `${API_URL}/api/v1/PersonalMuseo/confirmar-cambio-email`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              userId,
              nuevoEmail,
              token,
            }),
          }
        );

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));

          throw new Error(
            errorData.message ??
              errorData.mensaje ??
              'No se pudo confirmar el cambio de correo. El enlace puede haber expirado.'
          );
        }

        if (!cancelled) {
          setStatus('success');

          redirectTimeout = setTimeout(() => {
            navigate('/login');
          }, 4000);
        }
      } catch (error) {
        if (!cancelled) {
          setStatus('error');
          setErrorMessage(
            error instanceof Error
              ? error.message
              : 'Ocurrió un error inesperado.'
          );
        }
      }
    };

    confirmChangeEmail();

    return () => {
      cancelled = true;
      clearTimeout(redirectTimeout);
    };
  }, [searchParams, navigate]);

  return (
    <Box
      sx={{
        maxWidth: 450,
        mx: 'auto',
        mt: 12,
        p: 3,
        textAlign: 'center',
      }}
    >
      {status === 'verifying' && (
        <>
          <CircularProgress />
          <Typography variant="h5" mt={2}>
            Validando tus datos
          </Typography>
          <Typography mt={1}>
            Estamos confirmando el cambio de tu dirección de correo electrónico.
          </Typography>
        </>
      )}

      {status === 'success' && (
        <>
          <Typography variant="h5" color="success.main">
            ¡Correo actualizado con éxito!
          </Typography>
          <Typography mt={2}>
            Tu dirección de correo electrónico fue actualizada correctamente.
            Redirigiendo al inicio de sesión...
          </Typography>
        </>
      )}

      {status === 'error' && (
        <>
          <Typography variant="h5" color="error.main">
            Error al cambiar el correo
          </Typography>

          <Typography mt={2}>{errorMessage}</Typography>

          <Button
            variant="contained"
            sx={{ mt: 3 }}
            onClick={() => navigate('/login')}
          >
            Ir al inicio de sesión
          </Button>
        </>
      )}
    </Box>
  );
}
