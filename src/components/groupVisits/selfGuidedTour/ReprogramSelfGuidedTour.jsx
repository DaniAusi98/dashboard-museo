import * as React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import dayjs from 'dayjs';
import { useEffect, useRef, useState } from 'react';

import { authService } from '../../../lib/auth';
import useNotifications from '../../hooks/notification/useNotifications';
import useDialogs from '../../hooks/dialog/useDialogs';
import { API_URL } from '../../../services/api';

import {
  Box,
  Button,
  TextField,
  Typography,
  FormControl,
  FormLabel,
} from '@mui/material';

import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';

import AvailableCalendarAutoguiadas from '../selfGuidedTour/AvailableCalendarAutoguiadas';
import TematicasSelector from '../guidedTour/TopicsSelector';
import UbicacionInstitucion from '../../location/LocationInstitution';

export const ReprogramSelfGuidedTour = () => {
  const schema = z.object({
    institucionNombre: z.string().min(3, 'Mínimo 3 caracteres'),

    nombreSolicitante: z.string().min(1, 'Ingrese el nombre'),
    apellidoSolicitante: z.string().min(1, 'Ingrese el apellido'),

    emailSolicitante: z.email('Formato inválido'),

    telefonoSolicitante: z
      .string()
      .min(10, 'Mínimo 10 caracteres')
      .max(15, 'Máximo 15 caracteres'),

    institucionEmail: z.email('Formato inválido'),

    pais: z.string().min(1, 'Seleccione un país'),
    provincia: z.string().min(1, 'Seleccione una provincia'),
    localidad: z.string().min(1, 'Seleccione una localidad'),

    cantidadPersonas: z.coerce
      .number()
      .positive('La cantidad debe ser mayor a 0')
      .int('La cantidad debe ser un número entero')
      .min(1, 'Debe ingresar al menos una persona')
      .max(50, 'La cantidad máxima es 50'),

    diversidadFuncionalDescripcion: z.string().optional(),
    observaciones: z.string().optional(),

    preferredStartDateTime: z.string().min(1, 'Seleccione un horario'),
    preferredEndDateTime: z.string().min(1, 'Seleccione un horario'),

    tematicasIds: z
      .array(z.string())
      .min(1, 'Seleccione al menos una temática'),

    motivoReprogramacion: z.string().optional(),
  });

  const { id } = useParams();
  const navigate = useNavigate();

  const notifications = useNotifications();
  const dialogs = useDialogs();

  const calendarRef = useRef(null);
  const ubicacionRef = useRef(null);

  const [ubicacionInicial, setUbicacionInicial] = useState(null);

  const {
    register,
    control,
    setValue,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    mode: 'onSubmit',
    reValidateMode: 'onChange',
    defaultValues: {
      institucionNombre: '',
      nombreSolicitante: '',
      apellidoSolicitante: '',
      emailSolicitante: '',
      telefonoSolicitante: '',
      institucionEmail: '',

      pais: '',
      provincia: '',
      localidad: '',

      cantidadPersonas: '',
      diversidadFuncionalDescripcion: '',
      observaciones: '',

      preferredStartDateTime: '',
      preferredEndDateTime: '',

      tematicasIds: [],
      motivoReprogramacion: '',
    },
  });

  // ============================
  // CARGAR RESERVA
  // ============================

  useEffect(() => {
    const loadReservation = async () => {
      try {
        const response = await authService.authenticatedFetch(
          `${API_URL}/api/v1/VisitaAutoguiada/${id}`
        );

        if (!response.ok) {
          throw new Error('Error al cargar la reserva');
        }

        const reserva = await response.json();

        const ubicacion = {
          pais: reserva.paisInstitucion ?? '',
          provincia: reserva.provinciaInstitucion ?? '',
          localidad: reserva.ciudadInstitucion ?? '',
        };

        setUbicacionInicial(ubicacion);

        reset({
          institucionNombre: reserva.institucion ?? '',

          nombreSolicitante: reserva.nombreSolicitante ?? '',
          apellidoSolicitante: reserva.apellidoSolicitante ?? '',
          emailSolicitante: reserva.emailSolicitante?.valor ?? '',
          telefonoSolicitante: reserva.telefonoSolicitante?.valor ?? '',

          institucionEmail: reserva.emailInstitucion ?? '',

          pais: ubicacion.pais,
          provincia: ubicacion.provincia,
          localidad: ubicacion.localidad,

          cantidadPersonas: reserva.cantidadPersonas ?? '',

          diversidadFuncionalDescripcion: reserva.descripcionDiscapacidad ?? '',

          observaciones: reserva.observaciones ?? '',

          preferredStartDateTime: '',
          preferredEndDateTime: '',

          tematicasIds: reserva.tematicasDto?.map((t) => String(t.id)) ?? [],

          motivoReprogramacion: '',
        });
      } catch (error) {
        console.error(error);
        notifications.error('No fue posible cargar la reserva.');
      }
    };

    if (id) {
      loadReservation();
    }
  }, [id, reset]);

  const selectedStart = watch('preferredStartDateTime');
  const selectedEnd = watch('preferredEndDateTime');
  const tematicasIds = watch('tematicasIds');

  // ============================
  // UBICACIÓN
  // ============================

  const handleUbicacionChange = React.useCallback(
    ({ pais, provincia, localidad }) => {
      setValue('pais', pais, { shouldValidate: true });
      setValue('provincia', provincia, { shouldValidate: true });
      setValue('localidad', localidad, { shouldValidate: true });
    },
    [setValue]
  );

  // ============================
  // SUBMIT
  // ============================

  const onSubmit = async (data) => {
    const confirmed = await dialogs.confirm(
      `La visita será reprogramada para el ${dayjs(
        data.preferredStartDateTime
      ).format('DD/MM/YYYY HH:mm')}. ¿Desea continuar?`,
      {
        title: 'Confirmar reprogramación',
        okText: 'Reprogramar',
        cancelText: 'Cancelar',
        severity: 'warning',
      }
    );

    if (!confirmed) {
      return;
    }

    const payload = {
      Institucion: data.institucionNombre,

      NombreSolicitante: data.nombreSolicitante,
      ApellidoSolicitante: data.apellidoSolicitante,
      EmailSolicitante: data.emailSolicitante,
      TelefonoSolicitante: data.telefonoSolicitante,

      EmailInstitucion: data.institucionEmail,

      PaisInstitucion: data.pais,
      ProvinciaInstitucion: data.provincia,
      LocalidadInstitucion: data.localidad,

      Inicio: data.preferredStartDateTime,
      Fin: data.preferredEndDateTime,

      DiversidadFuncionalDescripcion: data.diversidadFuncionalDescripcion,

      Observaciones: data.observaciones,
      MotivoReprogramacion: data.motivoReprogramacion,

      CantidadPersonas: data.cantidadPersonas,
      TematicasIds: data.tematicasIds,
    };

    console.log('PAYLOAD REPROGRAMACIÓN AUTOGUIADA:', payload);

    try {
      const response = await authService.authenticatedFetch(
        `${API_URL}/api/v1/VisitaAutoguiada/${id}/reprogramar-visita-autoguiada`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(payload),
        }
      );

      if (!response.ok) {
        throw new Error('Error al reprogramar la visita');
      }

      await calendarRef.current?.refreshAvailability();

      notifications.show('La visita fue reprogramada exitosamente', {
        severity: 'success',
      });

      navigate('/reservations');
    } catch (error) {
      console.error(error);

      notifications.show('No se pudo reprogramar la visita', {
        severity: 'error',
      });
    }
  };

  return (
    <Box
      sx={{
        maxWidth: 1000,
        margin: '0 auto',
        px: {
          xs: 2,
          sm: 3,
        },
        mt: 4,
      }}
    >
      <Box
        component="form"
        onSubmit={handleSubmit(
          (data) => onSubmit(data),
          (errors) => console.log('SUBMIT ERROR', errors)
        )}
        sx={{
          maxWidth: 600,
          margin: '0 auto',
          display: 'flex',
          flexDirection: 'column',
          gap: 3,
          p: {
            xs: 2,
            sm: 4,
          },
          bgcolor: 'background.paper',
          borderRadius: 2,
          boxShadow: 3,
        }}
      >
        <Typography
          variant="h4"
          sx={{
            textAlign: 'center',
            width: '100%',
          }}
        >
          Reprogramar Visita Autoguiada
        </Typography>

        {/* DATOS DEL SOLICITANTE */}

        <FormControl fullWidth margin="normal">
          <FormLabel sx={{ mb: 1 }}>Nombre del solicitante</FormLabel>
          <TextField
            fullWidth
            error={!!errors.nombreSolicitante}
            helperText={errors.nombreSolicitante?.message}
            {...register('nombreSolicitante')}
          />
        </FormControl>

        <FormControl fullWidth margin="normal">
          <FormLabel sx={{ mb: 1 }}>Apellido del solicitante</FormLabel>
          <TextField
            fullWidth
            error={!!errors.apellidoSolicitante}
            helperText={errors.apellidoSolicitante?.message}
            {...register('apellidoSolicitante')}
          />
        </FormControl>

        <FormControl fullWidth margin="normal">
          <FormLabel sx={{ mb: 1 }}>Email del solicitante</FormLabel>
          <TextField
            fullWidth
            error={!!errors.emailSolicitante}
            helperText={errors.emailSolicitante?.message}
            {...register('emailSolicitante')}
          />
        </FormControl>

        <FormControl fullWidth margin="normal">
          <FormLabel sx={{ mb: 1 }}>Teléfono del solicitante</FormLabel>
          <TextField
            fullWidth
            error={!!errors.telefonoSolicitante}
            helperText={errors.telefonoSolicitante?.message}
            {...register('telefonoSolicitante')}
          />
        </FormControl>

        {/* DATOS DE LA INSTITUCIÓN */}

        <FormControl fullWidth margin="normal">
          <FormLabel sx={{ mb: 1 }}>Nombre de la institución</FormLabel>
          <TextField
            fullWidth
            error={!!errors.institucionNombre}
            helperText={errors.institucionNombre?.message}
            {...register('institucionNombre')}
          />
        </FormControl>

        <FormControl fullWidth margin="normal">
          <FormLabel sx={{ mb: 1 }}>Email de la institución</FormLabel>
          <TextField
            fullWidth
            error={!!errors.institucionEmail}
            helperText={errors.institucionEmail?.message}
            {...register('institucionEmail')}
          />
        </FormControl>

        {/* UBICACIÓN */}

        <Box>
          <Typography variant="subtitle1" fontWeight="medium" sx={{ mb: 1 }}>
            Ubicación actual de la institución
          </Typography>

          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            {ubicacionInicial
              ? [
                  ubicacionInicial.localidad,
                  ubicacionInicial.provincia,
                  ubicacionInicial.pais,
                ]
                  .filter(Boolean)
                  .join(', ')
              : 'Cargando ubicación...'}
          </Typography>

          <UbicacionInstitucion
            resetRef={ubicacionRef}
            onChange={handleUbicacionChange}
            errors={errors}
            initialValue={ubicacionInicial}
          />
        </Box>

        {/* CANTIDAD */}

        <FormControl fullWidth margin="normal">
          <FormLabel sx={{ mb: 1 }}>Cantidad de personas</FormLabel>

          <TextField
            type="number"
            fullWidth
            error={!!errors.cantidadPersonas}
            helperText={errors.cantidadPersonas?.message}
            {...register('cantidadPersonas')}
          />
        </FormControl>

        {/* DIVERSIDAD FUNCIONAL */}

        <FormControl fullWidth margin="normal">
          <FormLabel sx={{ mb: 1 }}>
            Descripción de diversidad funcional
          </FormLabel>

          <TextField
            multiline
            rows={4}
            fullWidth
            error={!!errors.diversidadFuncionalDescripcion}
            helperText={errors.diversidadFuncionalDescripcion?.message}
            {...register('diversidadFuncionalDescripcion')}
          />
        </FormControl>

        {/* OBSERVACIONES */}

        <FormControl fullWidth margin="normal">
          <FormLabel sx={{ mb: 1 }}>Observaciones</FormLabel>

          <TextField
            multiline
            rows={4}
            fullWidth
            error={!!errors.observaciones}
            helperText={errors.observaciones?.message}
            {...register('observaciones')}
          />
        </FormControl>

        {/* MOTIVO DE REPROGRAMACIÓN */}

        <FormControl fullWidth margin="normal">
          <FormLabel sx={{ mb: 1 }}>Motivo de la reprogramación</FormLabel>

          <TextField
            multiline
            rows={3}
            fullWidth
            {...register('motivoReprogramacion')}
          />
        </FormControl>

        {/* TEMÁTICAS */}

        <TematicasSelector name="tematicasIds" control={control} />

        {/* CALENDARIO */}

        <AvailableCalendarAutoguiadas
          ref={calendarRef}
          selectedStart={selectedStart}
          visitaId={id}
          tematicasIds={tematicasIds}
          onTimeSelect={(inicio, fin) => {
            setValue('preferredStartDateTime', inicio || '', {
              shouldValidate: true,
            });

            setValue('preferredEndDateTime', fin || '', {
              shouldValidate: true,
            });
          }}
        />

        {selectedStart && selectedEnd && (
          <Typography sx={{ mt: 2 }}>
            Seleccionado: {dayjs(selectedStart).format('DD/MM/YYYY HH:mm')}
            {' - '}
            {dayjs(selectedEnd).format('HH:mm')}
          </Typography>
        )}

        {errors.preferredStartDateTime && (
          <Typography color="error">
            {errors.preferredStartDateTime.message}
          </Typography>
        )}

        {errors.preferredEndDateTime && (
          <Typography color="error">
            {errors.preferredEndDateTime.message}
          </Typography>
        )}

        <Button type="submit" variant="contained">
          Reprogramar
        </Button>
      </Box>
    </Box>
  );
};
