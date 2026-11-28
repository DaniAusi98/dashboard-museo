import { Box, Typography, TextField, Button, MenuItem } from '@mui/material';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate } from 'react-router-dom';

import { API_URL } from '../../services/api';
import { authService } from '../../lib/auth';
import useNotifications from '../hooks/notification/useNotifications';

const schema = z.object({
  NombreRecurso: z.string().trim().min(1, 'El nombre es obligatorio'),
  TipoRecurso: z.string().min(1, 'Seleccioná un tipo de recurso'),
  Descripcion: z.string().trim().min(1, 'La descripción es obligatoria'),
  CantidadTotal: z
    .string()
    .min(1, 'La cantidad es obligatoria')
    .refine(
      (value) => Number.isInteger(Number(value)) && Number(value) > 0,
      'La cantidad debe ser un número entero mayor a cero'
    ),
});

const tiposRecurso = [
  { value: 0, label: 'Mobiliario' },
  { value: 1, label: 'Tecnológico' },
  { value: 2, label: 'Audiovisual' },
];

const CreateResource = () => {
  const navigate = useNavigate();
  const { success, error } = useNotifications();

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      NombreRecurso: '',
      TipoRecurso: '',
      Descripcion: '',
      CantidadTotal: '',
    },
  });

  const onSubmit = async (data) => {
    try {
      const response = await authService.authenticatedFetch(
        `${API_URL}/api/v1/Recurso/create-resource`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            NombreRecurso: data.NombreRecurso,
            TipoRecurso: Number(data.TipoRecurso),
            Descripcion: data.Descripcion,
            CantidadTotal: Number(data.CantidadTotal),
          }),
        }
      );

      if (!response.ok) {
        const resultado = await response.json();
        throw new Error(resultado.message || 'No se pudo crear el recurso');
      }

      success('Recurso creado correctamente');
      navigate('/roomsAndResources');
    } catch (err) {
      console.error('Error al crear el recurso:', err);
      error(err.message || 'Ocurrió un error al crear el recurso');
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
          Crear recurso
        </Typography>

        <Controller
          name="NombreRecurso"
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              label="Nombre del recurso"
              fullWidth
              error={!!errors.NombreRecurso}
              helperText={errors.NombreRecurso?.message}
            />
          )}
        />

        <Controller
          name="TipoRecurso"
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              select
              label="Tipo de recurso"
              fullWidth
              error={!!errors.TipoRecurso}
              helperText={errors.TipoRecurso?.message}
            >
              {tiposRecurso.map((tipo) => (
                <MenuItem key={tipo.value} value={String(tipo.value)}>
                  {tipo.label}
                </MenuItem>
              ))}
            </TextField>
          )}
        />

        <Controller
          name="Descripcion"
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              label="Descripción"
              fullWidth
              multiline
              rows={4}
              error={!!errors.Descripcion}
              helperText={errors.Descripcion?.message}
            />
          )}
        />

        <Controller
          name="CantidadTotal"
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              label="Cantidad total"
              type="number"
              fullWidth
              error={!!errors.CantidadTotal}
              helperText={errors.CantidadTotal?.message}
              slotProps={{
                htmlInput: { min: 1, step: 1 },
              }}
            />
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
            {isSubmitting ? 'Guardando...' : 'Crear recurso'}
          </Button>
        </Box>
      </Box>
    </Box>
  );
};

export default CreateResource;
