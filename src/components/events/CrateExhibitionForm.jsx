import { useEffect, useRef, useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import dayjs from 'dayjs';
import customParseFormat from 'dayjs/plugin/customParseFormat';
import 'dayjs/locale/es';
import { useNavigate } from 'react-router-dom';

import { authService } from '../../lib/auth';
import useNotifications from '../../components/hooks/notification/useNotifications';
import { API_URL } from '../../services/api';

import EventAvailabilityCalendar from '../events/EventAvailabilityCalendar';
import ImageUpload from '../ImageUpload';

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
  Stack,
  TextField,
  Typography,
  Divider,
} from '@mui/material';

import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { TimePicker } from '@mui/x-date-pickers/TimePicker';

dayjs.extend(customParseFormat);

// --------------------------------------------------
// FUNCIONES PARA FECHAS
// --------------------------------------------------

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

// --------------------------------------------------
// VALIDACIÓN
// --------------------------------------------------

const schema = z.object({
  NombreResponsable: z
    .string()
    .trim()
    .min(3, 'Ingresá el nombre del responsable'),

  TelefonoResponsable: z
    .string()
    .min(10, 'Mínimo 10 caracteres')
    .max(15, 'Máximo 15 caracteres'),

  EmailResponsable: z.string().email('Ingresá un correo electrónico válido'),

  TituloPropuesta: z.string().trim().min(1, 'Ingresá el título de la muestra'),

  Publico: z.string().trim().min(1, 'Ingresá el público destinatario'),

  DescripcionMuestra: z
    .string()
    .trim()
    .min(1, 'Ingresá la descripción de la muestra'),

  FundamentacionMuestra: z
    .string()
    .trim()
    .min(1, 'Ingresá la fundamentación de la muestra'),

  Institucion: z.string(),

  EmailInstitucion: z
    .string()
    .refine(
      (valor) => !valor.trim() || z.string().email().safeParse(valor).success,
      'Ingresá un correo electrónico válido'
    ),

  RequiereDifusion: z.boolean(),

  Inicio: z.string().min(1, 'Seleccione un período disponible'),

  Fin: z.string().min(1, 'Seleccione un período disponible'),

  SalasIds: z.array(z.string()).min(1, 'Seleccione al menos una sala'),

  LogisticaMuestraTemporal: z
    .object({
      FechaMontaje: z
        .string()
        .min(1, 'Ingresá la fecha')
        .refine(esFechaValida, 'Usá el formato DD/MM/AAAA'),

      HoraMontaje: z
        .string()
        .regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Usá el formato HH:mm'),

      FechaMontajeHasta: z
        .string()
        .min(1, 'Ingresá la fecha')
        .refine(esFechaValida, 'Usá el formato DD/MM/AAAA'),

      HoraMontajeHasta: z
        .string()
        .regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Usá el formato HH:mm'),

      FechaDesmontaje: z
        .string()
        .min(1, 'Ingresá la fecha')
        .refine(esFechaValida, 'Usá el formato DD/MM/AAAA'),

      HoraDesmontaje: z
        .string()
        .regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Usá el formato HH:mm'),

      FechaDesmontajeHasta: z
        .string()
        .min(1, 'Ingresá la fecha')
        .refine(esFechaValida, 'Usá el formato DD/MM/AAAA'),

      HoraDesmontajeHasta: z
        .string()
        .regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Usá el formato HH:mm'),
    })
    .superRefine((data, ctx) => {
      const fechasValidas =
        esFechaValida(data.FechaMontaje) &&
        esFechaValida(data.FechaMontajeHasta) &&
        esFechaValida(data.FechaDesmontaje) &&
        esFechaValida(data.FechaDesmontajeHasta);

      const horasValidas = [
        data.HoraMontaje,
        data.HoraMontajeHasta,
        data.HoraDesmontaje,
        data.HoraDesmontajeHasta,
      ].every((hora) => /^([01]\d|2[0-3]):[0-5]\d$/.test(hora));

      if (!fechasValidas || !horasValidas) {
        return;
      }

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

      if (montajeInicio > montajeFin) {
        ctx.addIssue({
          code: 'custom',
          message:
            'El inicio del montaje no puede ser posterior a su finalización',
          path: ['FechaMontajeHasta'],
        });
      }

      if (desmontajeInicio > desmontajeFin) {
        ctx.addIssue({
          code: 'custom',
          message:
            'El inicio del desmontaje no puede ser posterior a su finalización',
          path: ['FechaDesmontajeHasta'],
        });
      }

      if (montajeFin >= desmontajeInicio) {
        ctx.addIssue({
          code: 'custom',
          message:
            'El desmontaje debe comenzar después de finalizar el montaje',
          path: ['FechaDesmontaje'],
        });
      }
    }),

  Imagenes: z.array(z.instanceof(File)),
}).superRefine((data, ctx) => {
  const periodoInicio = dayjs(data.Inicio, 'YYYY-MM-DDTHH:mm', true);
  const periodoFin = dayjs(data.Fin, 'YYYY-MM-DDTHH:mm', true);
  const logistica = data.LogisticaMuestraTemporal;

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
      path: ['LogisticaMuestraTemporal', 'FechaMontaje'],
    },
    {
      fecha: logistica.FechaMontajeHasta,
      hora: logistica.HoraMontajeHasta,
      nombre: 'El fin del montaje',
      path: ['LogisticaMuestraTemporal', 'FechaMontajeHasta'],
    },
    {
      fecha: logistica.FechaDesmontaje,
      hora: logistica.HoraDesmontaje,
      nombre: 'El inicio del desmontaje',
      path: ['LogisticaMuestraTemporal', 'FechaDesmontaje'],
    },
    {
      fecha: logistica.FechaDesmontajeHasta,
      hora: logistica.HoraDesmontajeHasta,
      nombre: 'El fin del desmontaje',
      path: ['LogisticaMuestraTemporal', 'FechaDesmontajeHasta'],
    },
  ];

  momentosLogistica.forEach(({ fecha, hora, nombre, path }) => {
    const momento = dayjs(
      convertirFechaHoraISO(fecha, hora),
      'YYYY-MM-DDTHH:mm',
      true
    );

    if (
      momento.isBefore(periodoInicio) ||
      momento.isAfter(periodoFin)
    ) {
      ctx.addIssue({
        code: 'custom',
        message: `${nombre} debe estar dentro del período seleccionado para la sala`,
        path,
      });
    }
  });
});

// --------------------------------------------------
// VALORES INICIALES
// --------------------------------------------------

const valoresIniciales = {
  NombreResponsable: '',
  TelefonoResponsable: '',
  EmailResponsable: '',

  TituloPropuesta: '',
  Publico: '',
  DescripcionMuestra: '',
  FundamentacionMuestra: '',

  Institucion: '',
  EmailInstitucion: '',

  RequiereDifusion: false,

  Inicio: '',
  Fin: '',

  SalasIds: [],

  LogisticaMuestraTemporal: {
    FechaMontaje: '',
    HoraMontaje: '',
    FechaMontajeHasta: '',
    HoraMontajeHasta: '',
    FechaDesmontaje: '',
    HoraDesmontaje: '',
    FechaDesmontajeHasta: '',
    HoraDesmontajeHasta: '',
  },

  Imagenes: [],
};

// --------------------------------------------------
// COMPONENTE
// --------------------------------------------------

export default function FormularioCrearMuestra() {
  const notifications = useNotifications();
  const calendarRef = useRef(null);
  const navigate = useNavigate();

  const [salas, setSalas] = useState([]);
  const [loadingSalas, setLoadingSalas] = useState(true);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    control,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    mode: 'onSubmit',
    reValidateMode: 'onChange',
    defaultValues: valoresIniciales,
  });

  const salasIds = watch('SalasIds');
  const inicio = watch('Inicio');
  const fin = watch('Fin');

  // --------------------------------------------------
  // OBTENER SALAS
  // --------------------------------------------------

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

  // --------------------------------------------------
  // CAMBIAR SALAS
  // --------------------------------------------------

  const handleSalaChange = (salaId) => {
    const value = salasIds ?? [];

    const nuevasSalas = value.includes(salaId)
      ? value.filter((id) => id !== salaId)
      : [...value, salaId];

    setValue('SalasIds', nuevasSalas, {
      shouldValidate: true,
      shouldDirty: true,
    });

    // La disponibilidad anterior deja de ser válida.
    setValue('Inicio', '', { shouldValidate: true });
    setValue('Fin', '', { shouldValidate: true });
  };

  // --------------------------------------------------
  // CONFIGURACIÓN DEL CALENDARIO
  // --------------------------------------------------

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

  // --------------------------------------------------
  // ENVIAR FORMULARIO
  // --------------------------------------------------

  const onSubmit = async (data) => {
    try {
      const formData = new FormData();

      // Responsable
      formData.append('NombreResponsable', data.NombreResponsable.trim());
      formData.append('TelefonoResponsable', data.TelefonoResponsable);
      formData.append('EmailResponsable', data.EmailResponsable.trim());

      // Información de la muestra
      formData.append('TituloPropuesta', data.TituloPropuesta.trim());
      formData.append('Publico', data.Publico.trim());
      formData.append('DescripcionMuestra', data.DescripcionMuestra.trim());
      formData.append(
        'FundamentacionMuestra',
        data.FundamentacionMuestra.trim()
      );

      // Campos opcionales
      if (data.Institucion.trim()) {
        formData.append('Institucion', data.Institucion.trim());
      }

      if (data.EmailInstitucion.trim()) {
        formData.append('EmailInstitucion', data.EmailInstitucion.trim());
      }

      // Difusión
      formData.append('RequiereDifusion', String(data.RequiereDifusion));

      // Período completo de ocupación de la sala
      formData.append('Inicio', data.Inicio);
      formData.append('Fin', data.Fin);

      // Logística
      const logistica = data.LogisticaMuestraTemporal;

      formData.append(
        'LogisticaMuestraTemporal.FechaMontaje',
        convertirFechaHoraISO(logistica.FechaMontaje, logistica.HoraMontaje)
      );

      formData.append(
        'LogisticaMuestraTemporal.FechaMontajeHasta',
        convertirFechaHoraISO(
          logistica.FechaMontajeHasta,
          logistica.HoraMontajeHasta
        )
      );

      formData.append(
        'LogisticaMuestraTemporal.FechaDesmontaje',
        convertirFechaHoraISO(
          logistica.FechaDesmontaje,
          logistica.HoraDesmontaje
        )
      );

      formData.append(
        'LogisticaMuestraTemporal.FechaDesmontajeHasta',
        convertirFechaHoraISO(
          logistica.FechaDesmontajeHasta,
          logistica.HoraDesmontajeHasta
        )
      );

      // Salas
      data.SalasIds.forEach((salaId) => {
        formData.append('SalasIds', salaId);
      });

      // Imágenes nuevas
      data.Imagenes.forEach((imagen) => {
        formData.append('imagenes', imagen);
      });

      const response = await authService.authenticatedFetch(
        `${API_URL}/api/v1/Eventos/crear-muestra`,
        {
          method: 'POST',
          body: formData,
        }
      );

      const resultado = await response.json().catch(() => null);

      if (!response.ok || resultado?.success === false) {
        throw new Error(resultado?.message || 'No se pudo crear la muestra.');
      }

      const muestraId = resultado?.id;
      if (!muestraId) {
        throw new Error(
          'La respuesta no incluyó el identificador de la muestra.'
        );
      }

      reset(valoresIniciales);
      calendarRef.current?.refreshAvailability?.();

      notifications.showAction(
        'Muestra creada',
        'La muestra se creó correctamente.',
        {
          severity: 'success',
          actionText: 'Ir al detalle',
          onAction: () => navigate(`/exhibition-details/${muestraId}`),
        }
      );
    } catch (error) {
      console.error('Error al crear la muestra:', error);

      notifications.error(
        error.message || 'Ocurrió un error al crear la muestra.'
      );
    }
  };

  // --------------------------------------------------
  // RENDER
  // --------------------------------------------------

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale="es">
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
          onSubmit={handleSubmit(onSubmit)}
          sx={{
            width: '100%',
            maxWidth: 1000,
            display: 'flex',
            flexDirection: 'column',
            gap: 2,
            p: { xs: 2, sm: 4 },
            bgcolor: 'background.paper',
            borderRadius: 2,
            boxShadow: 3,
          }}
        >
          <Typography variant="h4">Crear muestra temporal</Typography>

          <Typography color="text.secondary">
            Complete la información necesaria para registrar una nueva muestra
            temporal en el Museo.
          </Typography>

          <Divider />

          {/* RESPONSABLE */}

          <Typography variant="h5">Datos del responsable</Typography>

          <TextField
            label="Nombre y apellido"
            fullWidth
            {...register('NombreResponsable')}
            error={!!errors.NombreResponsable}
            helperText={errors.NombreResponsable?.message}
          />

          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
            <TextField
              label="Teléfono"
              fullWidth
              {...register('TelefonoResponsable')}
              error={!!errors.TelefonoResponsable}
              helperText={errors.TelefonoResponsable?.message}
            />

            <TextField
              label="Correo electrónico"
              type="email"
              fullWidth
              {...register('EmailResponsable')}
              error={!!errors.EmailResponsable}
              helperText={errors.EmailResponsable?.message}
            />
          </Stack>

          <Divider />

          {/* DATOS DE LA MUESTRA */}

          <Typography variant="h5">Datos de la muestra</Typography>

          <TextField
            label="Título de la muestra"
            fullWidth
            {...register('TituloPropuesta')}
            error={!!errors.TituloPropuesta}
            helperText={errors.TituloPropuesta?.message}
          />

          <TextField
            label="Público destinatario"
            fullWidth
            multiline
            minRows={2}
            {...register('Publico')}
            error={!!errors.Publico}
            helperText={errors.Publico?.message}
          />

          <TextField
            label="Descripción de la muestra"
            fullWidth
            multiline
            minRows={4}
            {...register('DescripcionMuestra')}
            error={!!errors.DescripcionMuestra}
            helperText={errors.DescripcionMuestra?.message}
          />

          <TextField
            label="Fundamentación de la muestra"
            fullWidth
            multiline
            minRows={4}
            {...register('FundamentacionMuestra')}
            error={!!errors.FundamentacionMuestra}
            helperText={errors.FundamentacionMuestra?.message}
          />

          <Divider />

          {/* INSTITUCIÓN */}

          <Typography variant="h5">Institución</Typography>

          <TextField
            label="Nombre de la institución"
            fullWidth
            {...register('Institucion')}
          />

          <TextField
            label="Correo electrónico de la institución"
            type="email"
            fullWidth
            {...register('EmailInstitucion')}
            error={!!errors.EmailInstitucion}
            helperText={errors.EmailInstitucion?.message}
          />

          <Divider />

          {/* SALAS */}

          <Typography variant="h5">Salas solicitadas</Typography>

          <FormControl fullWidth error={!!errors.SalasIds}>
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

          <Divider />

          {/* DISPONIBILIDAD */}

          <Typography variant="h5">Seleccionar fechas</Typography>

          <Typography variant="body2" color="text.secondary">
            Seleccione en el calendario el período completo durante el cual la
            sala estará ocupada. Debe incluir los días de montaje, exposición y
            desmontaje de la muestra. A continuación podrá indicar los horarios
            específicos de cada etapa en la sección de logística.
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

          <Box
            sx={{
              p: 2,
              border: '1px solid',
              borderColor: 'divider',
              borderRadius: 1,
            }}
          >
            <Typography variant="subtitle1" sx={{ mb: 1 }}>
              <strong>Período de ocupación de la sala</strong>
            </Typography>

            <Typography>
              <strong>Desde:</strong>{' '}
              {inicio
                ? dayjs(inicio).format('DD/MM/YYYY HH:mm')
                : 'Sin seleccionar'}
            </Typography>

            <Typography sx={{ mt: 1 }}>
              <strong>Hasta:</strong>{' '}
              {fin ? dayjs(fin).format('DD/MM/YYYY HH:mm') : 'Sin seleccionar'}
            </Typography>
          </Box>

          <Divider />

          {/* LOGÍSTICA */}

          <Typography variant="h5">
            Logística de montaje y desmontaje
          </Typography>

          <Typography variant="body2" color="text.secondary">
            Indique las fechas y horarios específicos en los que se realizarán
            las tareas de montaje y desmontaje.
          </Typography>

          {/* MONTAJE */}

          <Typography variant="subtitle1">Montaje</Typography>

          <Typography variant="body2" color="text.secondary">
            Inicio
          </Typography>

          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
            <Controller
              name="LogisticaMuestraTemporal.FechaMontaje"
              control={control}
              render={({ field }) => {
                const fecha = field.value
                  ? dayjs(field.value, 'DD/MM/YYYY', true)
                  : null;

                return (
                  <DatePicker
                    label="Fecha"
                    format="DD/MM/YYYY"
                    value={fecha?.isValid() ? fecha : null}
                    onChange={(newValue) =>
                      field.onChange(
                        newValue?.isValid() ? newValue.format('DD/MM/YYYY') : ''
                      )
                    }
                    slotProps={{
                      textField: {
                        fullWidth: true,
                        error: !!errors.LogisticaMuestraTemporal?.FechaMontaje,
                        helperText:
                          errors.LogisticaMuestraTemporal?.FechaMontaje
                            ?.message,
                      },
                    }}
                  />
                );
              }}
            />

            <Controller
              name="LogisticaMuestraTemporal.HoraMontaje"
              control={control}
              render={({ field }) => {
                const hora = field.value
                  ? dayjs(`2000-01-01T${field.value}`)
                  : null;

                return (
                  <TimePicker
                    label="Hora"
                    ampm={false}
                    format="HH:mm"
                    value={hora?.isValid() ? hora : null}
                    onChange={(newValue) =>
                      field.onChange(
                        newValue?.isValid() ? newValue.format('HH:mm') : ''
                      )
                    }
                    slotProps={{
                      textField: {
                        fullWidth: true,
                        error: !!errors.LogisticaMuestraTemporal?.HoraMontaje,
                        helperText:
                          errors.LogisticaMuestraTemporal?.HoraMontaje?.message,
                      },
                    }}
                  />
                );
              }}
            />
          </Stack>

          <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
            Finalización
          </Typography>

          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
            <Controller
              name="LogisticaMuestraTemporal.FechaMontajeHasta"
              control={control}
              render={({ field }) => {
                const fecha = field.value
                  ? dayjs(field.value, 'DD/MM/YYYY', true)
                  : null;

                return (
                  <DatePicker
                    label="Fecha"
                    format="DD/MM/YYYY"
                    value={fecha?.isValid() ? fecha : null}
                    onChange={(newValue) =>
                      field.onChange(
                        newValue?.isValid() ? newValue.format('DD/MM/YYYY') : ''
                      )
                    }
                    slotProps={{
                      textField: {
                        fullWidth: true,
                        error:
                          !!errors.LogisticaMuestraTemporal?.FechaMontajeHasta,
                        helperText:
                          errors.LogisticaMuestraTemporal?.FechaMontajeHasta
                            ?.message,
                      },
                    }}
                  />
                );
              }}
            />

            <Controller
              name="LogisticaMuestraTemporal.HoraMontajeHasta"
              control={control}
              render={({ field }) => {
                const hora = field.value
                  ? dayjs(`2000-01-01T${field.value}`)
                  : null;

                return (
                  <TimePicker
                    label="Hora"
                    ampm={false}
                    format="HH:mm"
                    value={hora?.isValid() ? hora : null}
                    onChange={(newValue) =>
                      field.onChange(
                        newValue?.isValid() ? newValue.format('HH:mm') : ''
                      )
                    }
                    slotProps={{
                      textField: {
                        fullWidth: true,
                        error:
                          !!errors.LogisticaMuestraTemporal?.HoraMontajeHasta,
                        helperText:
                          errors.LogisticaMuestraTemporal?.HoraMontajeHasta
                            ?.message,
                      },
                    }}
                  />
                );
              }}
            />
          </Stack>

          {/* DESMONTAJE */}

          <Typography variant="subtitle1" sx={{ mt: 2 }}>
            Desmontaje
          </Typography>

          <Typography variant="body2" color="text.secondary">
            Inicio
          </Typography>

          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
            <Controller
              name="LogisticaMuestraTemporal.FechaDesmontaje"
              control={control}
              render={({ field }) => {
                const fecha = field.value
                  ? dayjs(field.value, 'DD/MM/YYYY', true)
                  : null;

                return (
                  <DatePicker
                    label="Fecha"
                    format="DD/MM/YYYY"
                    value={fecha?.isValid() ? fecha : null}
                    onChange={(newValue) =>
                      field.onChange(
                        newValue?.isValid() ? newValue.format('DD/MM/YYYY') : ''
                      )
                    }
                    slotProps={{
                      textField: {
                        fullWidth: true,
                        error:
                          !!errors.LogisticaMuestraTemporal?.FechaDesmontaje,
                        helperText:
                          errors.LogisticaMuestraTemporal?.FechaDesmontaje
                            ?.message,
                      },
                    }}
                  />
                );
              }}
            />

            <Controller
              name="LogisticaMuestraTemporal.HoraDesmontaje"
              control={control}
              render={({ field }) => {
                const hora = field.value
                  ? dayjs(`2000-01-01T${field.value}`)
                  : null;

                return (
                  <TimePicker
                    label="Hora"
                    ampm={false}
                    format="HH:mm"
                    value={hora?.isValid() ? hora : null}
                    onChange={(newValue) =>
                      field.onChange(
                        newValue?.isValid() ? newValue.format('HH:mm') : ''
                      )
                    }
                    slotProps={{
                      textField: {
                        fullWidth: true,
                        error:
                          !!errors.LogisticaMuestraTemporal?.HoraDesmontaje,
                        helperText:
                          errors.LogisticaMuestraTemporal?.HoraDesmontaje
                            ?.message,
                      },
                    }}
                  />
                );
              }}
            />
          </Stack>

          <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
            Finalización
          </Typography>

          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
            <Controller
              name="LogisticaMuestraTemporal.FechaDesmontajeHasta"
              control={control}
              render={({ field }) => {
                const fecha = field.value
                  ? dayjs(field.value, 'DD/MM/YYYY', true)
                  : null;

                return (
                  <DatePicker
                    label="Fecha"
                    format="DD/MM/YYYY"
                    value={fecha?.isValid() ? fecha : null}
                    onChange={(newValue) =>
                      field.onChange(
                        newValue?.isValid() ? newValue.format('DD/MM/YYYY') : ''
                      )
                    }
                    slotProps={{
                      textField: {
                        fullWidth: true,
                        error:
                          !!errors.LogisticaMuestraTemporal
                            ?.FechaDesmontajeHasta,
                        helperText:
                          errors.LogisticaMuestraTemporal?.FechaDesmontajeHasta
                            ?.message,
                      },
                    }}
                  />
                );
              }}
            />

            <Controller
              name="LogisticaMuestraTemporal.HoraDesmontajeHasta"
              control={control}
              render={({ field }) => {
                const hora = field.value
                  ? dayjs(`2000-01-01T${field.value}`)
                  : null;

                return (
                  <TimePicker
                    label="Hora"
                    ampm={false}
                    format="HH:mm"
                    value={hora?.isValid() ? hora : null}
                    onChange={(newValue) =>
                      field.onChange(
                        newValue?.isValid() ? newValue.format('HH:mm') : ''
                      )
                    }
                    slotProps={{
                      textField: {
                        fullWidth: true,
                        error:
                          !!errors.LogisticaMuestraTemporal
                            ?.HoraDesmontajeHasta,
                        helperText:
                          errors.LogisticaMuestraTemporal?.HoraDesmontajeHasta
                            ?.message,
                      },
                    }}
                  />
                );
              }}
            />
          </Stack>

          <Divider />

          {/* DIFUSIÓN */}

          <Typography variant="h5">Difusión</Typography>

          <FormControlLabel
            control={<Checkbox {...register('RequiereDifusion')} />}
            label="La muestra requiere difusión"
          />

          <Divider />

          {/* IMÁGENES */}

          <Typography variant="h5">Imágenes de la muestra</Typography>

          <Typography variant="body2" color="text.secondary">
            Puede adjuntar imágenes de referencia o material promocional de la
            muestra.
          </Typography>

          <ImageUpload
            imagenes={watch('Imagenes') || []}
            onChange={(updater) => {
              const actuales = watch('Imagenes') || [];

              setValue(
                'Imagenes',
                typeof updater === 'function' ? updater(actuales) : updater,
                {
                  shouldDirty: true,
                  shouldValidate: true,
                }
              );
            }}
          />

          {/* ENVIAR */}

          <Button
            type="submit"
            variant="contained"
            fullWidth
            size="large"
            sx={{ mt: 2 }}
            disabled={isSubmitting || loadingSalas}
          >
            {isSubmitting ? (
              <CircularProgress size={24} color="inherit" />
            ) : (
              'Enviar'
            )}
          </Button>
        </Box>
      </Box>
    </LocalizationProvider>
  );
}
