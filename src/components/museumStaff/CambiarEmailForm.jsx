import * as React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Button,
  FormControl,
  FormLabel,
  TextField,
  Typography,
  Card,
  Stack,
} from '@mui/material';

import { styled } from '@mui/material/styles';

import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';

import useNotifications from '../../components/hooks/notification/useNotifications';
import { API_URL } from '../../services/api';
import { authService } from '../../lib/auth';

const FormContainer = styled(Stack)(({ theme }) => ({
  minHeight: '100vh',
  justifyContent: 'center',
  alignItems: 'center',
  padding: theme.spacing(2),
  backgroundColor: theme.palette.background.default,
}));

const FormCard = styled(Card)(({ theme }) => ({
  width: '100%',
  maxWidth: 500,
  padding: theme.spacing(4),
  display: 'flex',
  flexDirection: 'column',
  gap: theme.spacing(2),
  borderRadius: theme.shape.borderRadius * 2,
}));

const schema = z.object({
  nuevoEmail: z
    .string()
    .trim()
    .min(1, 'El correo es obligatorio')
    .email('Email inválido'),
});

export default function CambiarEmailForm({ userId }) {
  const navigate = useNavigate();
  const { success, error } = useNotifications();

  const [loading, setLoading] = React.useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      nuevoEmail: '',
    },
  });

  const onSubmit = async (data) => {
    try {
      setLoading(true);

      const response = await authService.authenticatedFetch(
        `${API_URL}/api/v1/PersonalMuseo/${userId}/solicitar-cambio-email`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(data),
        }
      );

      const resultado = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(
          resultado?.message ||
            resultado?.mensaje ||
            'No se pudo solicitar el cambio de correo.'
        );
      }

      success(
        'Se envió el enlace de confirmación al nuevo correo electrónico.'
      );

      navigate(`/personal-museo/${userId}`);
    } catch (err) {
      console.error(err);
      error(err.message || 'No se pudo solicitar el cambio de correo.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <FormContainer>
      <FormCard elevation={3}>
        <Typography component="h1" variant="h4">
          Cambiar correo electrónico
        </Typography>

        <Typography variant="body2" color="text.secondary">
          Ingresá el nuevo correo electrónico. Se enviará un enlace para
          confirmar el cambio.
        </Typography>

        <Box
          component="form"
          onSubmit={handleSubmit(onSubmit)}
          sx={{
            display: 'flex',
            flexDirection: 'column',
            gap: 2,
          }}
        >
          <FormControl fullWidth>
            <FormLabel sx={{ mb: 1 }}>Nuevo correo electrónico</FormLabel>

            <TextField
              {...register('nuevoEmail')}
              type="email"
              error={!!errors.nuevoEmail}
              helperText={errors.nuevoEmail?.message}
            />
          </FormControl>

          <Button type="submit" variant="contained" disabled={loading}>
            {loading ? 'Enviando...' : 'Enviar confirmación'}
          </Button>

          <Button
            variant="outlined"
            onClick={() => navigate(-1)}
            disabled={loading}
          >
            Volver
          </Button>
        </Box>
      </FormCard>
    </FormContainer>
  );
}
