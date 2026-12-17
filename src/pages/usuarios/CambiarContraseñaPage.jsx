import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import {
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
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import VisibilityOffOutlinedIcon from '@mui/icons-material/VisibilityOffOutlined';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';

import { authService } from '../../lib/auth';
import useNotifications from '../../components/hooks/notification/useNotifications';

const schema = z
  .object({
    contrasenaActual: z.string().min(1, 'Ingresá tu contraseña actual.'),
    contrasenaNueva: z
      .string()
      .min(6, 'La nueva contraseña debe tener al menos 6 caracteres.'),
    confirmarContrasena: z
      .string()
      .min(1, 'Confirmá tu nueva contraseña.'),
  })
  .refine((data) => data.contrasenaNueva === data.confirmarContrasena, {
    message: 'Las contraseñas nuevas no coinciden.',
    path: ['confirmarContrasena'],
  });

const bloquearPortapapeles = (event) => event.preventDefault();

export default function CambiarContraseñaPage() {
  const navigate = useNavigate();
  const notifications = useNotifications();
  const [visiblePasswords, setVisiblePasswords] = useState({
    actual: false,
    nueva: false,
    confirmar: false,
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    mode: 'onSubmit',
    reValidateMode: 'onChange',
    defaultValues: {
      contrasenaActual: '',
      contrasenaNueva: '',
      confirmarContrasena: '',
    },
  });

  const onSubmit = async (data) => {
    try {
      const response = await authService.authenticatedFetch(
        `${authService.baseUrl}/api/v1/PersonalMuseo/cambiar-contraseña`,
        {
          method: 'POST',
          body: JSON.stringify({
            ContraseñaActual: data.contrasenaActual,
            ConstraseñaNueva: data.contrasenaNueva,
          }),
        }
      );

      const responseText = await response.text();
      let responseData;

      if (responseText) {
        try {
          responseData = JSON.parse(responseText);
        } catch {
          responseData = { message: responseText };
        }
      }

      if (!response.ok) {
        throw new Error(
          responseData?.message ||
            responseData?.title ||
            'No se pudo cambiar la contraseña.'
        );
      }

      reset();
      notifications.success('La contraseña se cambió correctamente.');
      navigate('/mi-cuenta');
    } catch (error) {
      console.error(error);
      notifications.error(
        error.message || 'No se pudo cambiar la contraseña.'
      );
    }
  };

  const bloquearAccionesPortapapeles = {
    onCopy: bloquearPortapapeles,
    onCut: bloquearPortapapeles,
    onPaste: bloquearPortapapeles,
  };

  const togglePasswordVisibility = (field) => {
    setVisiblePasswords((current) => ({
      ...current,
      [field]: !current[field],
    }));
  };

  const passwordAdornment = (field, label) => (
    <InputAdornment position="end">
      <IconButton
        type="button"
        aria-label={`${visiblePasswords[field] ? 'Ocultar' : 'Mostrar'} ${label}`}
        onClick={() => togglePasswordVisibility(field)}
        edge="end"
      >
        {visiblePasswords[field] ? (
          <VisibilityOffOutlinedIcon />
        ) : (
          <VisibilityOutlinedIcon />
        )}
      </IconButton>
    </InputAdornment>
  );

  return (
    <Box sx={{ width: '100%', maxWidth: 600, mx: 'auto' }}>
      <Typography variant="h4" component="h1" gutterBottom>
        Cambiar contraseña
      </Typography>
      <Typography color="text.secondary" sx={{ mb: 3 }}>
        Ingresá tu contraseña actual y elegí una nueva.
      </Typography>

      <Card variant="outlined">
        <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
          <Box
            component="form"
            onSubmit={handleSubmit(onSubmit)}
            noValidate
          >
            <Stack spacing={2.5}>
              <TextField
                {...register('contrasenaActual')}
                label="Contraseña actual"
                type={visiblePasswords.actual ? 'text' : 'password'}
                autoComplete="current-password"
                fullWidth
                error={!!errors.contrasenaActual}
                helperText={errors.contrasenaActual?.message}
                slotProps={{
                  input: {
                    endAdornment: passwordAdornment(
                      'actual',
                      'la contraseña actual'
                    ),
                  },
                }}
              />

              <TextField
                {...register('contrasenaNueva')}
                label="Nueva contraseña"
                type={visiblePasswords.nueva ? 'text' : 'password'}
                autoComplete="new-password"
                fullWidth
                error={!!errors.contrasenaNueva}
                helperText={errors.contrasenaNueva?.message}
                slotProps={{
                  htmlInput: bloquearAccionesPortapapeles,
                  input: {
                    endAdornment: passwordAdornment(
                      'nueva',
                      'la nueva contraseña'
                    ),
                  },
                }}
              />

              <TextField
                {...register('confirmarContrasena')}
                label="Repetir nueva contraseña"
                type={visiblePasswords.confirmar ? 'text' : 'password'}
                autoComplete="new-password"
                fullWidth
                error={!!errors.confirmarContrasena}
                helperText={errors.confirmarContrasena?.message}
                slotProps={{
                  htmlInput: bloquearAccionesPortapapeles,
                  input: {
                    endAdornment: passwordAdornment(
                      'confirmar',
                      'la confirmación de contraseña'
                    ),
                  },
                }}
              />

              <Button
                type="submit"
                variant="contained"
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Cambiando...' : 'Cambiar'}
              </Button>

              <Button
                startIcon={<ArrowBackIcon />}
                onClick={() => navigate('/mi-cuenta')}
                disabled={isSubmitting}
              >
                Volver a mi cuenta
              </Button>
            </Stack>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
}
