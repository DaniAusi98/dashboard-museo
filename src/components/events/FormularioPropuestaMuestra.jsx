import { useEffect, useRef, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import customParseFormat from 'dayjs/plugin/customParseFormat';

import { authService } from '../../lib/auth';
import useNotifications from '../../components/hooks/notification/useNotifications';
import { API_URL } from '../../../src/services/api';

import EventAvailabilityCalendar from '../events/EventAvailabilityCalendar';

import {
  Box,
  Button,
  Checkbox,
  CircularProgress,
  FormControl,
  FormControlLabel,
  FormGroup,
  FormHelperText,
  FormLabel,
  TextField,
  Typography,
  Stack,
  Divider,
} from '@mui/material';

import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { TimePicker } from '@mui/x-date-pickers/TimePicker';

import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';

dayjs.extend(customParseFormat);

// =========================
// FUNCIONES PARA FECHAS
// =========================

const esFechaValida = (fecha) => {
  if (!/^\d{2}\/\d{2}\/\d{4}$/.test(fecha)) {
    return false;
  }

  const [dia, mes, anio] = fecha.split('/').map(Number);
  const fechaDate = new Date(anio, mes - 1, dia);

  return (
    fechaDate.getFullYear() === anio &&
    fechaDate.getMonth() === mes - 1 &&
    fechaDate.getDate() === dia
  );
};

const convertirFechaISO = (fecha) => {
  const [dia, mes, anio] = fecha.split('/');
  return `${anio}-${mes}-${dia}`;
};

const convertirFechaHoraISO = (fecha, hora) => {
  return `${convertirFechaISO(fecha)}T${hora}`;
};

// =========================
// CAMPOS DE FECHA Y HORA
// =========================

function CampoFecha({ control, name, label, error, disabled = false }) {
  return (
    <Controller
      name={name}
      control={control}
      render={({ field }) => (
        <DatePicker
          label={label}
          format="DD/MM/YYYY"
          value={field.value ? dayjs(field.value, 'DD/MM/YYYY', true) : null}
          onChange={(value) => {
            field.onChange(
              value && value.isValid() ? value.format('DD/MM/YYYY') : ''
            );
          }}
          disabled={disabled}
          slotProps={{
            textField: {
              fullWidth: true,
              error: !!error,
              helperText: error?.message,
            },
          }}
        />
      )}
    />
  );
}

function CampoHora({ control, name, label, error, disabled = false }) {
  return (
    <Controller
      name={name}
      control={control}
      render={({ field }) => (
        <TimePicker
          label={label}
          format="HH:mm"
          ampm={false}
          value={field.value ? dayjs(`2000-01-01T${field.value}`) : null}
          onChange={(value) => {
            field.onChange(
              value && value.isValid() ? value.format('HH:mm') : ''
            );
          }}
          disabled={disabled}
          slotProps={{
            textField: {
              fullWidth: true,
              error: !!error,
              helperText: error?.message,
            },
          }}
        />
      )}
    />
  );
}

// =========================
// VALIDACIONES
// =========================

const schema = z
  .object({
    NombreApellidoResponsable: z.string().min(3, 'Mínimo 3 caracteres'),

    Telefono: z
      .string()
      .min(10, 'Mínimo 10 caracteres')
      .max(15, 'Máximo 15 caracteres'),

    EmailResponsable: z.string().email('Formato de email inválido'),

    TituloPropuesta: z.string().min(1, 'Ingrese el título de la muestra'),

    Inicio: z.string().min(1, 'Seleccione un período disponible'),

    Fin: z.string().min(1, 'Seleccione un período disponible'),

    SalasIds: z.array(z.string()).min(1, 'Seleccione al menos una sala'),

    LogisticaMuestraTemporalDto: z
      .object({
        FechaMontaje: z
          .string()
          .min(1, 'Ingrese la fecha')
          .refine(esFechaValida, 'Use el formato DD/MM/AAAA'),

        HoraMontaje: z
          .string()
          .regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Use el formato HH:mm'),

        FechaMontajeHasta: z
          .string()
          .min(1, 'Ingrese la fecha')
          .refine(esFechaValida, 'Use el formato DD/MM/AAAA'),

        HoraMontajeHasta: z
          .string()
          .regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Use el formato HH:mm'),

        FechaDesmontaje: z
          .string()
          .min(1, 'Ingrese la fecha')
          .refine(esFechaValida, 'Use el formato DD/MM/AAAA'),

        HoraDesmontaje: z
          .string()
          .regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Use el formato HH:mm'),

        FechaDesmontajeHasta: z
          .string()
          .min(1, 'Ingrese la fecha')
          .refine(esFechaValida, 'Use el formato DD/MM/AAAA'),

        HoraDesmontajeHasta: z
          .string()
          .regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Use el formato HH:mm'),
      })
      .superRefine((data, ctx) => {
        const montajeInicio = convertirFechaHoraISO(
          data.FechaMontaje,
          data.HoraMontaje
        );

        const montajeFin = convertirFechaHoraISO(
          data.FechaMontajeHasta,
          data.HoraMontajeHasta
        );

        const desmontajeInicio = convertirFechaHoraISO(
          data.FechaDesmontaje,
          data.HoraDesmontaje
        );

        const desmontajeFin = convertirFechaHoraISO(
          data.FechaDesmontajeHasta,
          data.HoraDesmontajeHasta
        );

        if (
          esFechaValida(data.FechaMontaje) &&
          esFechaValida(data.FechaMontajeHasta) &&
          /^([01]\d|2[0-3]):[0-5]\d$/.test(data.HoraMontaje) &&
          /^([01]\d|2[0-3]):[0-5]\d$/.test(data.HoraMontajeHasta) &&
          montajeInicio > montajeFin
        ) {
          ctx.addIssue({
            code: 'custom',
            message:
              'El inicio del montaje no puede ser posterior a su finalización',
            path: ['FechaMontajeHasta'],
          });
        }

        if (
          esFechaValida(data.FechaDesmontaje) &&
          esFechaValida(data.FechaDesmontajeHasta) &&
          /^([01]\d|2[0-3]):[0-5]\d$/.test(data.HoraDesmontaje) &&
          /^([01]\d|2[0-3]):[0-5]\d$/.test(data.HoraDesmontajeHasta) &&
          desmontajeInicio > desmontajeFin
        ) {
          ctx.addIssue({
            code: 'custom',
            message:
              'El inicio del desmontaje no puede ser posterior a su finalización',
            path: ['FechaDesmontajeHasta'],
          });
        }

        if (
          esFechaValida(data.FechaMontajeHasta) &&
          esFechaValida(data.FechaDesmontaje) &&
          /^([01]\d|2[0-3]):[0-5]\d$/.test(data.HoraMontajeHasta) &&
          /^([01]\d|2[0-3]):[0-5]\d$/.test(data.HoraDesmontaje) &&
          montajeFin >= desmontajeInicio
        ) {
          ctx.addIssue({
            code: 'custom',
            message:
              'El desmontaje debe comenzar después de finalizar el montaje',
            path: ['FechaDesmontaje'],
          });
        }
      }),
  })
  .superRefine((data, ctx) => {
    const periodoInicio = dayjs(data.Inicio, 'YYYY-MM-DDTHH:mm', true);
    const periodoFin = dayjs(data.Fin, 'YYYY-MM-DDTHH:mm', true);
    const logistica = data.LogisticaMuestraTemporalDto;

    const fechasValidas =
      esFechaValida(logistica.FechaMontaje) &&
      esFechaValida(logistica.FechaMontajeHasta) &&
      esFechaValida(logistica.FechaDesmontaje) &&
      esFechaValida(logistica.FechaDesmontajeHasta);

    const horasValidas = [
      logistica.HoraMontaje,
      logistica.HoraMontajeHasta,
      logistica.HoraDesmontaje,
      logistica.HoraDesmontajeHasta,
    ].every((hora) => /^([01]\d|2[0-3]):[0-5]\d$/.test(hora));

    if (
      !periodoInicio.isValid() ||
      !periodoFin.isValid() ||
      !fechasValidas ||
      !horasValidas
    ) {
      return;
    }

    const momentosLogistica = [
      {
        fecha: logistica.FechaMontaje,
        hora: logistica.HoraMontaje,
        nombre: 'El inicio del montaje',
        path: ['LogisticaMuestraTemporalDto', 'FechaMontaje'],
      },
      {
        fecha: logistica.FechaMontajeHasta,
        hora: logistica.HoraMontajeHasta,
        nombre: 'El fin del montaje',
        path: ['LogisticaMuestraTemporalDto', 'FechaMontajeHasta'],
      },
      {
        fecha: logistica.FechaDesmontaje,
        hora: logistica.HoraDesmontaje,
        nombre: 'El inicio del desmontaje',
        path: ['LogisticaMuestraTemporalDto', 'FechaDesmontaje'],
      },
      {
        fecha: logistica.FechaDesmontajeHasta,
        hora: logistica.HoraDesmontajeHasta,
        nombre: 'El fin del desmontaje',
        path: ['LogisticaMuestraTemporalDto', 'FechaDesmontajeHasta'],
      },
    ];

    momentosLogistica.forEach(({ fecha, hora, nombre, path }) => {
      const momento = dayjs(
        convertirFechaHoraISO(fecha, hora),
        'YYYY-MM-DDTHH:mm',
        true
      );

      if (momento.isBefore(periodoInicio) || momento.isAfter(periodoFin)) {
        ctx.addIssue({
          code: 'custom',
          message: `${nombre} debe estar dentro del período seleccionado para la sala`,
          path,
        });
      }
    });
  });

export default function FormularioPropuestaMuestra() {
  const navigate = useNavigate();
  const notifications = useNotifications();
  const calendarRef = useRef(null);

  const [salas, setSalas] = useState([]);
  const [loadingSalas, setLoadingSalas] = useState(true);

  const {
    register,
    control,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),

    mode: 'onSubmit',
    reValidateMode: 'onChange',

    defaultValues: {
      NombreApellidoResponsable: '',
      Telefono: '',
      EmailResponsable: '',
      TituloPropuesta: '',
      Inicio: '',
      Fin: '',
      SalasIds: [],

      LogisticaMuestraTemporalDto: {
        FechaMontaje: '',
        HoraMontaje: '',
        FechaMontajeHasta: '',
        HoraMontajeHasta: '',
        FechaDesmontaje: '',
        HoraDesmontaje: '',
        FechaDesmontajeHasta: '',
        HoraDesmontajeHasta: '',
      },
    },
  });

  const salasIds = watch('SalasIds');
  const inicio = watch('Inicio');
  const fin = watch('Fin');

  // =========================
  // OBTENER SALAS
  // =========================

  useEffect(() => {
    const obtenerSalas = async () => {
      setLoadingSalas(true);

      try {
        const response = await authService.authenticatedFetch(
          `${API_URL}/api/v1/eventos/salas-disponibles-eventos`,
          {
            method: 'GET',
          }
        );

        if (!response.ok) {
          throw new Error('Error al obtener las salas');
        }

        const result = await response.json();

        setSalas(result?.data?.items ?? []);
      } catch (error) {
        console.error('Error obteniendo salas:', error);

        notifications.error('No se pudieron obtener las salas.');

        setSalas([]);
      } finally {
        setLoadingSalas(false);
      }
    };

    obtenerSalas();
  }, []);

  // =========================
  // CAMBIAR SALAS
  // =========================

  const handleSalaChange = (salaId) => {
    const value = salasIds ?? [];

    const nuevasSalas = value.includes(salaId)
      ? value.filter((id) => id !== salaId)
      : [...value, salaId];

    setValue('SalasIds', nuevasSalas, {
      shouldValidate: true,
      shouldDirty: true,
    });

    setValue('Inicio', '', { shouldValidate: true });
    setValue('Fin', '', { shouldValidate: true });
  };

  // =========================
  // CONFIGURACIÓN DEL CALENDARIO
  // =========================

  const handleEventConfigurationChange = (configuracion) => {
    const inicio =
      configuracion.fechaInicio && configuracion.horaInicio
        ? `${configuracion.fechaInicio}T${configuracion.horaInicio}`
        : '';

    const fin =
      configuracion.fechaFin && configuracion.horaFin
        ? `${configuracion.fechaFin}T${configuracion.horaFin}`
        : '';

    setValue('Inicio', inicio, {
      shouldValidate: true,
      shouldDirty: true,
    });

    setValue('Fin', fin, {
      shouldValidate: true,
      shouldDirty: true,
    });
  };

  // =========================
  // SUBMIT
  // =========================

  const onSubmit = async (data) => {
    const logistica = data.LogisticaMuestraTemporalDto;

    const payload = {
      NombreApellidoResponsable: data.NombreApellidoResponsable,
      EmailResponsable: data.EmailResponsable,
      Telefono: data.Telefono,
      TituloPropuesta: data.TituloPropuesta,

      LogisticaMuestraTemporalDto: {
        FechaMontaje: convertirFechaHoraISO(
          logistica.FechaMontaje,
          logistica.HoraMontaje
        ),

        FechaMontajeHasta: convertirFechaHoraISO(
          logistica.FechaMontajeHasta,
          logistica.HoraMontajeHasta
        ),

        FechaDesmontaje: convertirFechaHoraISO(
          logistica.FechaDesmontaje,
          logistica.HoraDesmontaje
        ),

        FechaDesmontajeHasta: convertirFechaHoraISO(
          logistica.FechaDesmontajeHasta,
          logistica.HoraDesmontajeHasta
        ),
      },

      Inicio: data.Inicio,
      Fin: data.Fin,
      SalasIds: data.SalasIds,
    };

    try {
      const response = await authService.authenticatedFetch(
        `${API_URL}/api/v1/PropuestaEvento/crear-propuesta-muestra`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(payload),
        }
      );

      const resultado = await response.json().catch(() => null);

      if (!response.ok || resultado?.success === false) {
        throw new Error(resultado?.message || 'Error al crear la propuesta');
      }

      const propuestaId = resultado?.id;
      if (!propuestaId) {
        throw new Error(
          'La respuesta no incluyó el identificador de la propuesta.'
        );
      }

      reset();
      calendarRef.current?.refreshAvailability?.();

      notifications.showAction(
        'Propuesta de muestra creada',
        'La propuesta de muestra se creó correctamente.',
        {
          severity: 'success',
          actionText: 'Ir al detalle',
          onAction: () =>
            navigate(`/eventProposal/detalle-muestra/${propuestaId}`),
        }
      );
    } catch (error) {
      console.error('Error al crear la propuesta:', error);

      notifications.error(error.message || 'No se pudo crear la propuesta.');
    }
  };

  const onError = (errors) => {
    console.log('SUBMIT ERROR', errors);
  };

  // =========================
  // RENDER
  // =========================

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <Box
        sx={{
          minHeight: '100vh',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          p: 2,
          bgcolor: 'background.default',
        }}
      >
        <Box
          component="form"
          onSubmit={handleSubmit(onSubmit, onError)}
          sx={{
            width: '100%',
            maxWidth: 800,
            display: 'flex',
            flexDirection: 'column',
            gap: 2,
            p: { xs: 2, sm: 4 },
            bgcolor: 'background.paper',
            borderRadius: 2,
            boxShadow: 3,
          }}
        >
          <Typography variant="h4" sx={{ mb: 2 }}>
            Formulario de Propuesta de Muestra Temporal
          </Typography>

          {/* RESPONSABLE */}

          <Typography variant="h5" sx={{ mb: 1 }}>
            Datos del responsable de la muestra
          </Typography>

          <TextField
            label="Nombre y apellido"
            fullWidth
            margin="normal"
            {...register('NombreApellidoResponsable')}
            error={!!errors.NombreApellidoResponsable}
            helperText={errors.NombreApellidoResponsable?.message}
          />

          <TextField
            label="Teléfono"
            fullWidth
            margin="normal"
            {...register('Telefono')}
            error={!!errors.Telefono}
            helperText={errors.Telefono?.message}
          />

          <TextField
            label="Email"
            type="email"
            fullWidth
            margin="normal"
            {...register('EmailResponsable')}
            error={!!errors.EmailResponsable}
            helperText={errors.EmailResponsable?.message}
          />

          {/* DATOS DE LA MUESTRA */}

          <Divider />

          <Typography variant="h5" sx={{ mt: 1, mb: 1 }}>
            Datos de la muestra
          </Typography>

          <TextField
            label="Título de la muestra"
            fullWidth
            margin="normal"
            {...register('TituloPropuesta')}
            error={!!errors.TituloPropuesta}
            helperText={errors.TituloPropuesta?.message}
          />

          {/* SALAS */}

          <Divider />

          <Typography variant="h5" sx={{ mt: 1, mb: 1 }}>
            Salas solicitadas
          </Typography>

          <FormControl fullWidth margin="normal" error={!!errors.SalasIds}>
            <FormLabel sx={{ mb: 1 }}>Seleccione las salas</FormLabel>

            {loadingSalas ? (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <CircularProgress size={20} />
                <Typography variant="body2">Cargando salas...</Typography>
              </Box>
            ) : salas.length === 0 ? (
              <Typography variant="body2">No hay salas disponibles.</Typography>
            ) : (
              <FormGroup>
                {salas.map((sala) => (
                  <FormControlLabel
                    key={sala.id}
                    control={
                      <Checkbox
                        checked={salasIds?.includes(sala.id) ?? false}
                        onChange={() => handleSalaChange(sala.id)}
                      />
                    }
                    label={`${sala.nombre} — Capacidad: ${sala.capacidad}`}
                  />
                ))}
              </FormGroup>
            )}

            <FormHelperText>{errors.SalasIds?.message}</FormHelperText>
          </FormControl>

          {/* DISPONIBILIDAD */}

          <Divider />

          <Typography variant="h5" sx={{ mt: 1, mb: 1 }}>
            Seleccionar fechas
          </Typography>

          <Typography variant="body2" color="text.secondary">
            Seleccione en el calendario el período completo durante el cual la
            sala estará ocupada. Debe incluir los días de montaje, exposición y
            desmontaje. Los horarios específicos de cada etapa se indican más
            abajo en la sección de logística.
          </Typography>

          <EventAvailabilityCalendar
            ref={calendarRef}
            salasIds={salasIds}
            onEventConfigurationChange={handleEventConfigurationChange}
          />

          {errors.Inicio && (
            <FormHelperText error>{errors.Inicio.message}</FormHelperText>
          )}

          {errors.Fin && (
            <FormHelperText error>{errors.Fin.message}</FormHelperText>
          )}

          {/* FECHAS SELECCIONADAS */}

          <Box
            sx={{
              mt: 2,
              p: 2,
              border: '1px solid',
              borderColor: 'divider',
              borderRadius: 1,
            }}
          >
            <Typography variant="subtitle1" sx={{ mb: 1 }}>
              <strong>Período de ocupación de la sala</strong>
            </Typography>

            <Typography variant="body1">
              <strong>Inicio:</strong>{' '}
              {inicio
                ? dayjs(inicio).format('DD/MM/YYYY HH:mm')
                : 'Sin seleccionar'}
            </Typography>

            <Typography variant="body1" sx={{ mt: 1 }}>
              <strong>Finalización:</strong>{' '}
              {fin ? dayjs(fin).format('DD/MM/YYYY HH:mm') : 'Sin seleccionar'}
            </Typography>
          </Box>

          {/* LOGÍSTICA */}

          <Divider />

          <Typography variant="h5" sx={{ mt: 1, mb: 1 }}>
            Logística de montaje y desmontaje
          </Typography>

          <Typography variant="body2" color="text.secondary">
            Indique las fechas y horarios específicos de cada etapa.
          </Typography>

          {/* MONTAJE */}

          <Typography variant="subtitle1" sx={{ mt: 1 }}>
            Montaje
          </Typography>

          <Stack spacing={1}>
            <Typography variant="body2" color="text.secondary">
              Inicio
            </Typography>

            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
              <CampoFecha
                control={control}
                name="LogisticaMuestraTemporalDto.FechaMontaje"
                label="Fecha"
                error={errors.LogisticaMuestraTemporalDto?.FechaMontaje}
              />

              <CampoHora
                control={control}
                name="LogisticaMuestraTemporalDto.HoraMontaje"
                label="Hora"
                error={errors.LogisticaMuestraTemporalDto?.HoraMontaje}
              />
            </Stack>

            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
              Finalización
            </Typography>

            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
              <CampoFecha
                control={control}
                name="LogisticaMuestraTemporalDto.FechaMontajeHasta"
                label="Fecha"
                error={errors.LogisticaMuestraTemporalDto?.FechaMontajeHasta}
              />

              <CampoHora
                control={control}
                name="LogisticaMuestraTemporalDto.HoraMontajeHasta"
                label="Hora"
                error={errors.LogisticaMuestraTemporalDto?.HoraMontajeHasta}
              />
            </Stack>
          </Stack>

          {/* DESMONTAJE */}

          <Typography variant="subtitle1" sx={{ mt: 2 }}>
            Desmontaje
          </Typography>

          <Stack spacing={1}>
            <Typography variant="body2" color="text.secondary">
              Inicio
            </Typography>

            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
              <CampoFecha
                control={control}
                name="LogisticaMuestraTemporalDto.FechaDesmontaje"
                label="Fecha"
                error={errors.LogisticaMuestraTemporalDto?.FechaDesmontaje}
              />

              <CampoHora
                control={control}
                name="LogisticaMuestraTemporalDto.HoraDesmontaje"
                label="Hora"
                error={errors.LogisticaMuestraTemporalDto?.HoraDesmontaje}
              />
            </Stack>

            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
              Finalización
            </Typography>

            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
              <CampoFecha
                control={control}
                name="LogisticaMuestraTemporalDto.FechaDesmontajeHasta"
                label="Fecha"
                error={errors.LogisticaMuestraTemporalDto?.FechaDesmontajeHasta}
              />

              <CampoHora
                control={control}
                name="LogisticaMuestraTemporalDto.HoraDesmontajeHasta"
                label="Hora"
                error={errors.LogisticaMuestraTemporalDto?.HoraDesmontajeHasta}
              />
            </Stack>
          </Stack>

          {/* SUBMIT */}

          <Button
            type="submit"
            variant="contained"
            fullWidth
            sx={{ mt: 3 }}
            disabled={isSubmitting || loadingSalas}
          >
            {isSubmitting ? 'Creando propuesta...' : 'Enviar'}
          </Button>
        </Box>
      </Box>
    </LocalizationProvider>
  );
}
