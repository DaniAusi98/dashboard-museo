import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Button,
  FormControl,
  FormLabel,
  Stack,
  TextField,
  Typography,
  Card,
  CircularProgress,
} from '@mui/material';

import { styled } from '@mui/material/styles';
import { useForm, Controller } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';

import RolSelect from './RolSelect';
import useNotifications from '../../components/hooks/notification/useNotifications';
import { authService } from '../../lib/auth';
import { API_URL } from '../../services/api';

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
  nombre: z.string().trim().min(1, 'El nombre es obligatorio'),
  apellido: z.string().trim().min(1, 'El apellido es obligatorio'),
  telefono: z
    .string()
    .trim()
    .min(10, 'El teléfono debe tener al menos 10 dígitos'),
  rolUsuarioId: z.string().min(1, 'Seleccioná un rol'),
});

export default function EditPersonalMuseoForm({ id }) {
  const navigate = useNavigate();
  const { success, error } = useNotifications();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      nombre: '',
      apellido: '',
      telefono: '',
      rolUsuarioId: '',
    },
  });

  useEffect(() => {
    const controller = new AbortController();

    const loadPersonal = async () => {
      try {
        setLoading(true);

        const [personalResponse, rolesResponse] = await Promise.all([
          authService.authenticatedFetch(
            `${API_URL}/api/v1/PersonalMuseo/${id}`,
            { signal: controller.signal }
          ),
          fetch(`${API_URL}/api/v1/Usuario/getAllRoles`, {
            signal: controller.signal,
          }),
        ]);

        const personalResult = await personalResponse.json();
        const rolesResult = await rolesResponse.json();

        if (!personalResponse.ok || !personalResult.success) {
          throw new Error(
            personalResult.message || 'No se pudo obtener el personal.'
          );
        }

        if (!rolesResponse.ok) {
          throw new Error('No se pudieron obtener los roles.');
        }

        const personal = personalResult.data;
        const roles = rolesResult.data?.items || [];

        const rolActual = personal.roles?.[0];

        const rolEncontrado = roles.find(
          (rol) => rol.name?.toLowerCase() === rolActual?.toLowerCase()
        );

        reset({
          nombre: personal.nombre ?? '',
          apellido: personal.apellido ?? '',
          telefono: personal.telefono ?? '',
          rolUsuarioId: rolEncontrado?.id ?? '',
        });
      } catch (err) {
        if (err.name !== 'AbortError') {
          console.error(err);
          error(err.message || 'No se pudieron cargar los datos del personal.');
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    if (id) {
      loadPersonal();
    }

    return () => controller.abort();
  }, [id, reset]);

  const onSubmit = async (data) => {
    try {
      setSaving(true);

      const payload = {
        nombre: data.nombre,
        apellido: data.apellido,
        telefono: data.telefono,
        rolId: data.rolUsuarioId,
      };

      const response = await authService.authenticatedFetch(
        `${API_URL}/api/v1/PersonalMuseo/${id}/update`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(payload),
        }
      );

      const resultado = await response.json().catch(() => null);

      if (!response.ok || resultado?.success === false) {
        throw new Error(
          resultado?.message || 'No se pudieron actualizar los datos.'
        );
      }

      success('Los datos del personal se actualizaron correctamente.');

      navigate(`/personal-museo/${id}`);
    } catch (err) {
      console.error(err);
      error(err.message || 'No se pudieron actualizar los datos del personal.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          py: 5,
        }}
      >
        <CircularProgress />
      </Box>
    );
  }

  return (
    <FormContainer>
      <FormCard elevation={3}>
        <Typography component="h1" variant="h4">
          Editar personal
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
            <FormLabel sx={{ mb: 1 }}>Nombre</FormLabel>
            <TextField
              {...register('nombre')}
              error={!!errors.nombre}
              helperText={errors.nombre?.message}
            />
          </FormControl>

          <FormControl fullWidth>
            <FormLabel sx={{ mb: 1 }}>Apellido</FormLabel>
            <TextField
              {...register('apellido')}
              error={!!errors.apellido}
              helperText={errors.apellido?.message}
            />
          </FormControl>

          <FormControl fullWidth>
            <FormLabel sx={{ mb: 1 }}>Teléfono</FormLabel>
            <TextField
              {...register('telefono')}
              error={!!errors.telefono}
              helperText={errors.telefono?.message}
            />
          </FormControl>

          <Controller
            name="rolUsuarioId"
            control={control}
            render={({ field }) => (
              <RolSelect
                value={field.value}
                onChange={field.onChange}
                error={!!errors.rolUsuarioId}
                helperText={errors.rolUsuarioId?.message}
              />
            )}
          />

          <Button type="submit" variant="contained" disabled={saving}>
            {saving ? 'Guardando...' : 'Guardar cambios'}
          </Button>

          <Button
            variant="outlined"
            onClick={() => navigate(`/personal-museo/${id}`)}
            disabled={saving}
          >
            Cancelar
          </Button>
        </Box>
      </FormCard>
    </FormContainer>
  );
}
