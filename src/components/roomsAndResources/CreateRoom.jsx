import { Box, Typography, TextField, Button, MenuItem } from '@mui/material';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate } from 'react-router-dom';

import { API_URL } from '../../services/api';
import { authService } from '../../lib/auth';
import useNotifications from '../hooks/notification/useNotifications';

const schema = z.object({
  Nombre: z.string().trim().min(1, 'El nombre es obligatorio'),
  CodigoSala: z.string().trim().min(1, 'El código es obligatorio'),
  TipoSala: z.string().min(1, 'Seleccioná un tipo de sala'),
  Capacidad: z.coerce
    .number()
    .int('La capacidad debe ser un número entero')
    .positive('La capacidad debe ser mayor a cero'),
  Ubicacion: z.string().min(1, 'Seleccioná una ubicación'),
});

const tiposSala = [
  { value: 0, label: 'Exposición permanente' },
  { value: 1, label: 'Exposición temporal' },
  { value: 2, label: 'Hall' },
  { value: 3, label: 'Biblioteca' },
  { value: 4, label: 'Auditorio' },
  { value: 5, label: 'Aula educativa' },
  { value: 6, label: 'Reserva patrimonial' },
  { value: 7, label: 'Documentación' },
  { value: 8, label: 'Multifunción' },
  { value: 9, label: 'Exposición fotográfica' },
];

const ubicaciones = [
  { value: 0, label: 'Planta baja' },
  { value: 1, label: 'Primer piso' },
  { value: 2, label: 'Segundo piso' },
];

const CreateRoomPage = () => {
  const navigate = useNavigate();
  const { success, error } = useNotifications();

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      Nombre: '',
      CodigoSala: '',
      TipoSala: '',
      Capacidad: '',
      Ubicacion: '',
    },
  });

  const onSubmit = async (data) => {
    try {
      const response = await authService.authenticatedFetch(
        `${API_URL}/api/v1/Sala/crear-sala`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            Nombre: data.Nombre,
            CodigoSala: data.CodigoSala,
            TipoSala: Number(data.TipoSala),
            Capacidad: Number(data.Capacidad),
            Ubicacion: Number(data.Ubicacion),
          }),
        }
      );

      if (!response.ok) {
        const resultado = await response.json();
        throw new Error(resultado.message || 'No se pudo crear la sala');
      }

      success('Sala creada correctamente');
      navigate('/roomsAndResources');
    } catch (err) {
      console.error('Error al crear la sala:', err);
      error(err.message || 'Ocurrió un error al crear la sala');
    }
  };

  return (
    <Box
      sx={{
        maxWidth: 1000,
        mx: 'auto',
        px: { xs: 2, sm: 3 },
        mt: 4,
      }}
    >
      <Box
        component="form"
        onSubmit={handleSubmit(onSubmit)}
        sx={{
          bgcolor: 'background.paper',
          borderRadius: 2,
          maxWidth: 600,
          boxShadow: 3,
          mx: 'auto',
          display: 'flex',
          flexDirection: 'column',
          gap: 3,
          p: { xs: 2, sm: 4 },
        }}
      >
        <Typography variant="h4" fontWeight="bold">
          Crear sala
        </Typography>

        <Controller
          name="Nombre"
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              label="Nombre de la sala"
              fullWidth
              error={!!errors.Nombre}
              helperText={errors.Nombre?.message}
            />
          )}
        />

        <Controller
          name="CodigoSala"
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              label="Código de sala"
              fullWidth
              error={!!errors.CodigoSala}
              helperText={errors.CodigoSala?.message}
            />
          )}
        />

        <Controller
          name="TipoSala"
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              select
              label="Tipo de sala"
              fullWidth
              error={!!errors.TipoSala}
              helperText={errors.TipoSala?.message}
            >
              {tiposSala.map((tipo) => (
                <MenuItem key={tipo.value} value={String(tipo.value)}>
                  {tipo.label}
                </MenuItem>
              ))}
            </TextField>
          )}
        />

        <Controller
          name="Capacidad"
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              label="Capacidad"
              type="number"
              fullWidth
              error={!!errors.Capacidad}
              helperText={errors.Capacidad?.message}
              slotProps={{
                htmlInput: { min: 1, step: 1 },
              }}
            />
          )}
        />

        <Controller
          name="Ubicacion"
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              select
              label="Ubicación"
              fullWidth
              error={!!errors.Ubicacion}
              helperText={errors.Ubicacion?.message}
            >
              {ubicaciones.map((ubicacion) => (
                <MenuItem key={ubicacion.value} value={String(ubicacion.value)}>
                  {ubicacion.label}
                </MenuItem>
              ))}
            </TextField>
          )}
        />

        <Box
          sx={{
            display: 'flex',
            justifyContent: 'flex-end',
            gap: 2,
            flexWrap: 'wrap',
          }}
        >
          <Button
            variant="outlined"
            color="inherit"
            onClick={() => navigate('/roomsAndResources')}
            disabled={isSubmitting}
          >
            Cancelar
          </Button>

          <Button type="submit" variant="contained" disabled={isSubmitting}>
            {isSubmitting ? 'Guardando...' : 'Crear sala'}
          </Button>
        </Box>
      </Box>
    </Box>
  );
};

export default CreateRoomPage;
