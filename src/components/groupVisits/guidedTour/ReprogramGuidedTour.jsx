import * as React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useForm, Controller } from 'react-hook-form';
import dayjs from 'dayjs';
import { useEffect, useRef, useState } from 'react';

import { useAuth } from '../../../auth/AuthContext';
import { authService } from '../../../lib/auth';
import useNotifications from '../../hooks/notification/useNotifications';
import useDialogs from '../../hooks/dialog/useDialogs';
import { API_URL } from '../../../services/api';

import {
  Box,
  Button,
  TextField,
  Typography,
  FormHelperText,
  FormControl,
  Select,
  Radio,
  RadioGroup,
  FormControlLabel,
  FormLabel,
  MenuItem,
} from '@mui/material';

import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';

import AvailableCalendar from '../guidedTour/GuidedVisitsAvailabilityCalendar';
import TematicasSelector from '../guidedTour/TopicsSelector';
import UbicacionInstitucion from '../../location/LocationInstitution';

export const ReprogramGuidedTour = () => {
  const schema = z
    .object({
      institucionNombre: z.string().min(3, 'Mínimo 3 caracteres'),

      nombreSolicitante: z.string().min(1, 'Ingrese el nombre'),
      apellidoSolicitante: z.string().min(1, 'Ingrese el apellido'),
      emailSolicitante: z.email('Formato inválido'),
      telefonoSolicitante: z
        .string()
        .min(10, 'Mínimo 10 caracteres')
        .max(15, 'Máximo 15 caracteres'),

      institucionTelefono: z
        .string()
        .min(10, 'Mínimo 10 caracteres')
        .max(15, 'Máximo 15 caracteres'),

      institucionEmail: z.email('Formato inválido'),

      pais: z.string().min(1, 'Seleccione un país'),
      provincia: z.string().min(1, 'Seleccione una provincia'),
      localidad: z.string().min(1, 'Seleccione una localidad'),

      esEducativa: z.boolean(),

      nivelEducativo: z
        .string()
        .optional()
        .transform((val) =>
          val === '' || val === undefined ? undefined : Number(val)
        ),

      anioGrado: z.string().optional(),

      cantidadPersonas: z.coerce
        .number()
        .positive('La cantidad debe ser mayor a 0')
        .int('La cantidad debe ser un número entero')
        .min(10, 'Debe ser mayor a 10')
        .max(50, 'Debe ser menor o igual a 50'),

      diversidadFuncionalDescripcion: z.string().optional(),
      motivoRelacionVisita: z.string().optional(),
      observaciones: z.string().optional(),

      preferredStartDateTime: z.string().min(1, 'Seleccione un horario'),
      preferredEndDateTime: z.string().min(1, 'Seleccione un horario'),

      tematicasIds: z
        .array(z.string())
        .min(1, 'Seleccione al menos una temática'),

      motivoReprogramacion: z.string().optional(),
    })
    .check((ctx) => {
      const data = ctx.value;

      if (data.esEducativa) {
        if (data.nivelEducativo === undefined) {
          ctx.issues.push({
            code: 'custom',
            path: ['nivelEducativo'],
            message: 'Seleccione un nivel educativo',
          });
        }

        if (!data.anioGrado) {
          ctx.issues.push({
            code: 'custom',
            path: ['anioGrado'],
            message: 'Indique un sala/grado/año',
          });
        }
      }
    });

  const { user } = useAuth();
  const { id } = useParams();
  const navigate = useNavigate();

  const notifications = useNotifications();
  const dialogs = useDialogs();

  const calendarRef = useRef(null);
  const ubicacionRef = useRef(null);

  // Ubicación que se obtiene de la reserva.
  const [ubicacionInicial, setUbicacionInicial] = useState(null);

  const {
    register,
    control,
    setValue,
    watch,
    handleSubmit,
    reset,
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
      institucionTelefono: '',

      pais: '',
      provincia: '',
      localidad: '',

      esEducativa: false,
      nivelEducativo: '',
      anioGrado: '',
      cantidadPersonas: '',
      diversidadFuncionalDescripcion: '',
      motivoRelacionVisita: '',
      observaciones: '',
      preferredStartDateTime: '',
      preferredEndDateTime: '',
      tematicasIds: [],
      motivoReprogramacion: '',
    },
  });

  const nivelMap = {
    Inicial: '0',
    Primario: '1',
    Secundario: '2',
    Superior: '3',
  };

  // ============================
  // CARGAR RESERVA
  // ============================

  useEffect(() => {
    const loadReservation = async () => {
      try {
        const response = await authService.authenticatedFetch(
          `${API_URL}/api/v1/VisitasGuiadas/${id}`
        );

        if (!response.ok) {
          throw new Error('Error al cargar la reserva');
        }

        const reserva = await response.json();

        const esEducativaReserva =
          reserva.nivelCurso !== null &&
          reserva.nivelCurso !== undefined &&
          reserva.anioCurso !== null &&
          reserva.anioCurso !== undefined;

        // Precargar ubicación.
        const ubicacion = {
          pais: reserva.paisInstitucion ?? '',
          provincia: reserva.provinciaInstitucion ?? '',
          localidad: reserva.ciudadInstitucion ?? '',
        };

        setUbicacionInicial(ubicacion);

        setUbicacionInicial(ubicacion);

        reset({
          institucionNombre: reserva.institucion ?? '',
          nombreSolicitante: reserva.nombreSolicitante ?? '',
          apellidoSolicitante: reserva.apellidoSolicitante ?? '',
          emailSolicitante: reserva.emailSolicitante?.valor ?? '',
          telefonoSolicitante: reserva.telefonoSolicitante?.valor ?? '',

          institucionEmail: reserva.emailInstitucion ?? '',
          institucionTelefono: reserva.telefonoInstitucion ?? '',

          pais: ubicacion.pais,
          provincia: ubicacion.provincia,
          localidad: ubicacion.localidad,

          esEducativa: esEducativaReserva,

          nivelEducativo: esEducativaReserva
            ? (nivelMap[reserva.nivelCurso] ?? '')
            : '',

          anioGrado: esEducativaReserva ? String(reserva.anioCurso ?? '') : '',

          cantidadPersonas: reserva.cantidadPersonas ?? '',

          diversidadFuncionalDescripcion: reserva.descripcionDiscapacidad ?? '',

          motivoRelacionVisita: reserva.motivoVisita ?? '',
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

  const esEducativa = watch('esEducativa');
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
    const usuarioVisitanteId = user?.id ?? user?.Id;

    if (!usuarioVisitanteId) {
      notifications.show(
        'No se pudo identificar al usuario autenticado.',
        { severity: 'error' }
      );
      return;
    }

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
      VisitaId: id,
      UsuarioVisitanteId: usuarioVisitanteId,
      Institucion: data.institucionNombre,

      NombreSolicitante: data.nombreSolicitante,
      ApellidoSolicitante: data.apellidoSolicitante,
      EmailSolicitante: data.emailSolicitante,
      TelefonoSolicitante: data.telefonoSolicitante,

      TelefonoInstitucion: data.institucionTelefono,
      EmailInstitucion: data.institucionEmail,

      PaisInstitucion: data.pais,
      ProvinciaInstitucion: data.provincia,
      LocalidadInstitucion: data.localidad,

      Inicio: data.preferredStartDateTime,
      Fin: data.preferredEndDateTime,

      NivelEducativo: data.esEducativa ? Number(data.nivelEducativo) : null,

      AnioGrado: data.esEducativa ? data.anioGrado : null,

      DiversidadFuncionalDescripcion: data.diversidadFuncionalDescripcion,

      MotivoRelacionVisita: data.motivoRelacionVisita,
      Observaciones: data.observaciones,
      MotivoReprogramacion: data.motivoReprogramacion,

      CantidadPersonas: data.cantidadPersonas,
      TematicasIds: data.tematicasIds,
    };

    console.log('PAYLOAD REPROGRAMACIÓN:', payload);

    try {
      const response = await authService.authenticatedFetch(
        `${API_URL}/api/v1/VisitasGuiadas/${id}/reprogramar-visita-guiada`,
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
          (data) => {
            console.log('SUBMIT OK');
            console.log(data);
            onSubmit(data);
          },
          (errors) => {
            console.log('SUBMIT ERROR');
            console.log(errors);
          }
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
          Reprogramar Visita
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

        <FormControl fullWidth margin="normal">
          <FormLabel sx={{ mb: 1 }}>Teléfono de la institución</FormLabel>
          <TextField
            fullWidth
            error={!!errors.institucionTelefono}
            helperText={errors.institucionTelefono?.message}
            {...register('institucionTelefono')}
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

        {/* INSTITUCIÓN EDUCATIVA */}

        <Controller
          name="esEducativa"
          control={control}
          render={({ field }) => (
            <FormControl>
              <FormLabel>¿La institución es educativa?</FormLabel>

              <RadioGroup
                row
                value={field.value ? 'true' : 'false'}
                onChange={(e) => field.onChange(e.target.value === 'true')}
              >
                <FormControlLabel value="true" control={<Radio />} label="Sí" />

                <FormControlLabel
                  value="false"
                  control={<Radio />}
                  label="No"
                />
              </RadioGroup>
            </FormControl>
          )}
        />

        {/* NIVEL EDUCATIVO */}

        <Controller
          name="nivelEducativo"
          control={control}
          render={({ field }) => (
            <FormControl fullWidth error={!!errors.nivelEducativo}>
              <FormLabel sx={{ mb: 1 }}>Nivel educativo</FormLabel>

              <Select
                {...field}
                disabled={!esEducativa}
                value={field.value ?? ''}
              >
                <MenuItem value="">
                  <em>Seleccione</em>
                </MenuItem>

                <MenuItem value="0">Nivel Inicial</MenuItem>
                <MenuItem value="1">Nivel Primario</MenuItem>
                <MenuItem value="2">Nivel Secundario</MenuItem>
                <MenuItem value="3">Nivel Superior No Universitario</MenuItem>
                <MenuItem value="4">Nivel Superior Universitario</MenuItem>
                <MenuItem value="5">Otro</MenuItem>
              </Select>

              <FormHelperText>{errors.nivelEducativo?.message}</FormHelperText>
            </FormControl>
          )}
        />

        {/* AÑO / GRADO */}

        <FormControl fullWidth margin="normal">
          <FormLabel sx={{ mb: 1 }}>
            Indique un sala/grado/año. (Solo para instituciones educativas)
          </FormLabel>

          <TextField
            multiline
            rows={4}
            fullWidth
            disabled={!esEducativa}
            error={!!errors.anioGrado}
            helperText={errors.anioGrado?.message}
            {...register('anioGrado')}
          />
        </FormControl>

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

        {/* MOTIVO DE LA VISITA */}

        <FormControl fullWidth margin="normal">
          <FormLabel sx={{ mb: 1 }}>Motivo de la visita</FormLabel>

          <TextField
            multiline
            rows={4}
            fullWidth
            error={!!errors.motivoRelacionVisita}
            helperText={errors.motivoRelacionVisita?.message}
            {...register('motivoRelacionVisita')}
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

        <AvailableCalendar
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
