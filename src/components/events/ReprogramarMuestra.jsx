import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Checkbox,
  CircularProgress,
  FormControl,
  FormControlLabel,
  FormHelperText,
  FormLabel,
  Stack,
  TextField,
  Typography,
} from '@mui/material';

import { Controller, useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';

import dayjs from 'dayjs';
import customParseFormat from 'dayjs/plugin/customParseFormat';

import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { TimePicker } from '@mui/x-date-pickers/TimePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';

import { authService } from '../../lib/auth';
import useNotifications from '../hooks/notification/useNotifications';
import { API_URL } from '../../services/api';

import ImageUpload from '../ImageUpload';
import EventAvailabilityCalendar from './EventAvailabilityCalendar';

dayjs.extend(customParseFormat);

// =========================================================
// HELPERS DE FECHA Y HORA
// =========================================================

const separarFechaHora = (valor) => {
  if (!valor) {
    return { fecha: '', hora: '' };
  }

  const fecha = dayjs(valor);

  if (!fecha.isValid()) {
    return { fecha: '', hora: '' };
  }

  return {
    fecha: fecha.format('DD/MM/YYYY'),
    hora: fecha.format('HH:mm'),
  };
};

const convertirFechaISO = (fecha) => {
  if (!fecha) return '';

  const valor = dayjs(fecha, 'DD/MM/YYYY', true);

  return valor.isValid() ? valor.format('YYYY-MM-DD') : '';
};

const convertirFechaHoraISO = (fecha, hora) => {
  const fechaISO = convertirFechaISO(fecha);

  if (!fechaISO || !hora) return '';

  return `${fechaISO}T${hora}:00`;
};

const combinarFechaHora = (fecha, hora) => {
  if (!fecha || !hora) return null;

  const valor = dayjs(`${fecha} ${hora}`, 'DD/MM/YYYY HH:mm', true);

  return valor.isValid() ? valor : null;
};

// =========================================================
// CAMPOS DE FECHA Y HORA
// =========================================================

const CampoFecha = ({ control, name, label, error }) => (
  <Controller
    name={name}
    control={control}
    render={({ field }) => (
      <DatePicker
        label={label}
        format="DD/MM/YYYY"
        value={field.value ? dayjs(field.value, 'DD/MM/YYYY', true) : null}
        onChange={(fecha) =>
          field.onChange(
            fecha && fecha.isValid() ? fecha.format('DD/MM/YYYY') : ''
          )
        }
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

const CampoHora = ({ control, name, label, error }) => (
  <Controller
    name={name}
    control={control}
    render={({ field }) => (
      <TimePicker
        label={label}
        ampm={false}
        format="HH:mm"
        value={field.value ? dayjs(field.value, 'HH:mm', true) : null}
        onChange={(hora) =>
          field.onChange(hora && hora.isValid() ? hora.format('HH:mm') : '')
        }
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

// =========================================================
// VALIDACIONES
// =========================================================

const schema = z
  .object({
    muestraId: z.string().min(1),

    nombreResponsable: z.string().trim().min(3, 'Mínimo 3 caracteres'),

    telefonoResponsable: z
      .string()
      .min(10, 'Mínimo 10 caracteres')
      .max(15, 'Máximo 15 caracteres'),

    emailResponsable: z.string().email('Ingresá un correo electrónico válido'),

    tituloPropuesta: z
      .string()
      .trim()
      .min(1, 'Ingresá el título de la muestra'),

    publico: z.string().trim().min(1, 'Ingresá el tipo de público'),

    descripcionMuestra: z.string().optional(),

    fundamentacionMuestra: z.string().optional(),

    institucion: z.string().optional(),

    emailInstitucion: z
      .string()
      .refine(
        (valor) => !valor || z.string().email().safeParse(valor).success,
        'Ingresá un correo electrónico válido'
      ),

    requiereDifusion: z.boolean(),

    solicitarAsistenciaDifusion: z.boolean(),

    horario: z.object({
      inicio: z.string().min(1, 'Seleccione un horario'),
      fin: z.string().min(1, 'Seleccione un horario'),
    }),

    logisticaMuestraTemporal: z.object({
      fechaMontaje: z.string().min(1, 'Ingresá la fecha'),
      horaMontaje: z.string().min(1, 'Ingresá la hora'),

      fechaMontajeHasta: z.string().min(1, 'Ingresá la fecha'),
      horaMontajeHasta: z.string().min(1, 'Ingresá la hora'),

      fechaDesmontaje: z.string().min(1, 'Ingresá la fecha'),
      horaDesmontaje: z.string().min(1, 'Ingresá la hora'),

      fechaDesmontajeHasta: z.string().min(1, 'Ingresá la fecha'),
      horaDesmontajeHasta: z.string().min(1, 'Ingresá la hora'),
    }),

    salasIds: z.array(z.string()).min(1, 'Seleccione al menos una sala'),

    urlImagenes: z.array(z.string()),

    imagenes: z.array(z.instanceof(File)),
  })
  .superRefine((data, ctx) => {
    const logistica = data.logisticaMuestraTemporal;

    const montajeInicio = combinarFechaHora(
      logistica.fechaMontaje,
      logistica.horaMontaje
    );

    const montajeFin = combinarFechaHora(
      logistica.fechaMontajeHasta,
      logistica.horaMontajeHasta
    );

    const desmontajeInicio = combinarFechaHora(
      logistica.fechaDesmontaje,
      logistica.horaDesmontaje
    );

    const desmontajeFin = combinarFechaHora(
      logistica.fechaDesmontajeHasta,
      logistica.horaDesmontajeHasta
    );

    if (montajeInicio && montajeFin && !montajeFin.isAfter(montajeInicio)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'El fin del montaje debe ser posterior al inicio',
        path: ['logisticaMuestraTemporal', 'fechaMontajeHasta'],
      });
    }

    if (
      desmontajeInicio &&
      desmontajeFin &&
      !desmontajeFin.isAfter(desmontajeInicio)
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'El fin del desmontaje debe ser posterior al inicio',
        path: ['logisticaMuestraTemporal', 'fechaDesmontajeHasta'],
      });
    }

    if (
      montajeFin &&
      desmontajeInicio &&
      !desmontajeInicio.isAfter(montajeFin)
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'El desmontaje debe comenzar después del montaje',
        path: ['logisticaMuestraTemporal', 'fechaDesmontaje'],
      });
    }
  });

// =========================================================
// VALORES INICIALES
// =========================================================

const valoresIniciales = {
  muestraId: '',

  nombreResponsable: '',
  telefonoResponsable: '',
  emailResponsable: '',

  tituloPropuesta: '',
  publico: '',
  descripcionMuestra: '',
  fundamentacionMuestra: '',

  institucion: '',
  emailInstitucion: '',

  requiereDifusion: false,
  solicitarAsistenciaDifusion: false,

  horario: {
    inicio: '',
    fin: '',
  },

  logisticaMuestraTemporal: {
    fechaMontaje: '',
    horaMontaje: '',

    fechaMontajeHasta: '',
    horaMontajeHasta: '',

    fechaDesmontaje: '',
    horaDesmontaje: '',

    fechaDesmontajeHasta: '',
    horaDesmontajeHasta: '',
  },

  salasIds: [],

  urlImagenes: [],
  imagenes: [],
};

// =========================================================
// COMPONENTE
// =========================================================

const ReprogramarMuestra = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const notifications = useNotifications();

  const calendarRef = useRef(null);

  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');

  const [muestraId, setMuestraId] = useState('');

  const [salas, setSalas] = useState([]);
  const [loadingSalas, setLoadingSalas] = useState(true);

  const {
    register,
    control,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors, isValid },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: valoresIniciales,
    mode: 'onChange',
  });

  const inicio = watch('horario.inicio');
  const fin = watch('horario.fin');

  const salasIds = watch('salasIds');
  const imagenesExistentes = watch('urlImagenes');

  // =========================================================
  // OBTENER SALAS DISPONIBLES
  // =========================================================

  useEffect(() => {
    const obtenerSalas = async () => {
      setLoadingSalas(true);

      try {
        const response = await authService.authenticatedFetch(
          `${API_URL}/api/v1/eventos/salas-disponibles-eventos`,
          { method: 'GET' }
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

  // =========================================================
  // CARGAR DATOS DE LA MUESTRA
  // =========================================================

  useEffect(() => {
    const obtenerMuestra = async () => {
      try {
        setCargando(true);
        setError('');

        const response = await authService.authenticatedFetch(
          `${API_URL}/api/v1/Eventos/get-muestra-by?id=${encodeURIComponent(id)}`,
          { method: 'GET' }
        );

        if (!response.ok) {
          throw new Error('No se pudo cargar la muestra.');
        }

        const resultado = await response.json();
        const muestra = resultado?.data;

        if (!muestra) {
          throw new Error('No se encontró la muestra.');
        }

        const idMuestra = muestra.muestraId ?? id;

        setMuestraId(idMuestra);

        const salasMuestra = muestra.salaDtos ?? [];

        const salasSeleccionadas = salasMuestra.map((sala) => String(sala.id));

        const montaje = separarFechaHora(
          muestra.logisticaMuestraTemporal?.fechaMontaje
        );

        const montajeHasta = separarFechaHora(
          muestra.logisticaMuestraTemporal?.fechaMontajeHasta
        );

        const desmontaje = separarFechaHora(
          muestra.logisticaMuestraTemporal?.fechaDesmontaje
        );

        const desmontajeHasta = separarFechaHora(
          muestra.logisticaMuestraTemporal?.fechaDesmontajeHasta
        );

        reset({
          muestraId: idMuestra,

          nombreResponsable: muestra.nombreApellidoResponsable ?? '',

          telefonoResponsable: muestra.telefonoResponsable?.valor ?? '',

          emailResponsable: muestra.emailResponsable?.valor ?? '',

          tituloPropuesta: muestra.tituloPropuesta ?? '',

          publico: muestra.publico ?? '',

          descripcionMuestra: muestra.descripcionMuestra ?? '',

          fundamentacionMuestra: muestra.fundamentacionMuestra ?? '',

          institucion: muestra.institucion ?? '',

          emailInstitucion:
            muestra.emailInstitucion?.valor ?? muestra.emailInstitucion ?? '',

          requiereDifusion: muestra.requiereDifusion ?? false,

          solicitarAsistenciaDifusion: muestra.solicitaFlyer ?? false,

          horario: {
            inicio: muestra.horario?.inicio ?? '',
            fin: muestra.horario?.fin ?? '',
          },

          logisticaMuestraTemporal: {
            fechaMontaje: montaje.fecha,
            horaMontaje: montaje.hora,

            fechaMontajeHasta: montajeHasta.fecha,
            horaMontajeHasta: montajeHasta.hora,

            fechaDesmontaje: desmontaje.fecha,
            horaDesmontaje: desmontaje.hora,

            fechaDesmontajeHasta: desmontajeHasta.fecha,
            horaDesmontajeHasta: desmontajeHasta.hora,
          },

          salasIds: salasSeleccionadas,

          urlImagenes: muestra.urlImagenes ?? [],

          imagenes: [],
        });
      } catch (err) {
        setError(err.message || 'Ocurrió un error al cargar la muestra.');
      } finally {
        setCargando(false);
      }
    };

    if (id) {
      obtenerMuestra();
    }
  }, [id, reset]);

  // =========================================================
  // CAMBIAR SELECCIÓN DE SALAS
  // =========================================================

  const handleSalaChange = (field, salaId) => {
    const value = field.value ?? [];

    const nuevasSalas = value.includes(salaId)
      ? value.filter((id) => id !== salaId)
      : [...value, salaId];

    field.onChange(nuevasSalas);

    // Al cambiar las salas se debe seleccionar nuevamente el horario.
    setValue('horario.inicio', '', {
      shouldValidate: true,
      shouldDirty: true,
    });

    setValue('horario.fin', '', {
      shouldValidate: true,
      shouldDirty: true,
    });
  };

  // =========================================================
  // CAMBIAR CONFIGURACIÓN DEL HORARIO DESDE EL CALENDARIO
  // =========================================================

  const handleEventConfigurationChange = (configuracion) => {
    const nuevoInicio =
      configuracion.fechaInicio && configuracion.horaInicio
        ? `${configuracion.fechaInicio}T${configuracion.horaInicio}`
        : '';

    const nuevoFin =
      configuracion.fechaFin && configuracion.horaFin
        ? `${configuracion.fechaFin}T${configuracion.horaFin}`
        : '';

    setValue('horario.inicio', nuevoInicio, {
      shouldValidate: true,
      shouldDirty: true,
    });

    setValue('horario.fin', nuevoFin, {
      shouldValidate: true,
      shouldDirty: true,
    });
  };

  // =========================================================
  // ENVIAR REPROGRAMACIÓN
  // =========================================================

  const enviarFormulario = async (data) => {
    if (!data.horario.inicio || !data.horario.fin) {
      notifications.error('Seleccioná un nuevo horario para la muestra.');
      return;
    }

    if (!data.salasIds || data.salasIds.length === 0) {
      notifications.error('La muestra debe tener al menos una sala.');
      return;
    }

    const logistica = data.logisticaMuestraTemporal;

    const fechaMontaje = convertirFechaHoraISO(
      logistica.fechaMontaje,
      logistica.horaMontaje
    );

    const fechaMontajeHasta = convertirFechaHoraISO(
      logistica.fechaMontajeHasta,
      logistica.horaMontajeHasta
    );

    const fechaDesmontaje = convertirFechaHoraISO(
      logistica.fechaDesmontaje,
      logistica.horaDesmontaje
    );

    const fechaDesmontajeHasta = convertirFechaHoraISO(
      logistica.fechaDesmontajeHasta,
      logistica.horaDesmontajeHasta
    );

    if (
      !fechaMontaje ||
      !fechaMontajeHasta ||
      !fechaDesmontaje ||
      !fechaDesmontajeHasta
    ) {
      notifications.error('Completá todas las fechas y horarios de logística.');
      return;
    }

    try {
      setGuardando(true);

      const formData = new FormData();

      formData.append('MuestraId', muestraId);

      formData.append('NombreResponsable', data.nombreResponsable);

      formData.append('TelefonoResponsable', data.telefonoResponsable);

      formData.append('EmailResponsable', data.emailResponsable);

      formData.append('TituloPropuesta', data.tituloPropuesta);

      formData.append('Publico', data.publico);

      formData.append('DescripcionMuestra', data.descripcionMuestra || '');

      formData.append(
        'FundamentacionMuestra',
        data.fundamentacionMuestra || ''
      );

      formData.append('Institucion', data.institucion || '');

      formData.append('EmailInstitucion', data.emailInstitucion || '');

      formData.append('Inicio', data.horario.inicio);

      formData.append('Fin', data.horario.fin);

      formData.append('RequiereDifusion', String(data.requiereDifusion));

      formData.append(
        'SolicitarAsistenciaDifusion',
        String(data.solicitarAsistenciaDifusion)
      );

      // Logística de la muestra.
      formData.append('LogisticaMuestraTemporal.FechaMontaje', fechaMontaje);

      formData.append(
        'LogisticaMuestraTemporal.FechaMontajeHasta',
        fechaMontajeHasta
      );

      formData.append(
        'LogisticaMuestraTemporal.FechaDesmontaje',
        fechaDesmontaje
      );

      formData.append(
        'LogisticaMuestraTemporal.FechaDesmontajeHasta',
        fechaDesmontajeHasta
      );

      // Salas seleccionadas.
      data.salasIds.forEach((salaId) => {
        formData.append('SalasIds', salaId);
      });

      // Imágenes existentes que se conservaron.
      data.urlImagenes.forEach((url) => {
        formData.append('UrlImagenes', url);
      });

      // Imágenes nuevas.
      data.imagenes.forEach((imagen) => {
        formData.append('imagenes', imagen);
      });

      const response = await authService.authenticatedFetch(
        `${API_URL}/api/v1/Eventos/update-muestra`,
        {
          method: 'PUT',
          body: formData,
        }
      );

      if (!response.ok) {
        const mensaje = await response.text();

        throw new Error(mensaje || 'No se pudo reprogramar la muestra.');
      }

      notifications.success('Muestra reprogramada correctamente.');

      navigate(-1);
    } catch (err) {
      notifications.error(
        err.message || 'Ocurrió un error al reprogramar la muestra.'
      );
    } finally {
      setGuardando(false);
    }
  };

  // =========================================================
  // FORMATEAR FECHAS
  // =========================================================

  const formatearFecha = (fecha) => {
    if (!fecha) return 'Sin seleccionar';

    const valor = dayjs(fecha);

    if (!valor.isValid()) return fecha;

    return valor.format('DD/MM/YYYY HH:mm');
  };

  // =========================================================
  // ESTADOS DE CARGA Y ERROR
  // =========================================================

  if (cargando) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Box sx={{ p: 3 }}>
        <Alert severity="error">{error}</Alert>
      </Box>
    );
  }

  // =========================================================
  // RENDER
  // =========================================================

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <Box sx={{ maxWidth: 900, mx: 'auto', p: { xs: 2, md: 4 } }}>
        <Card>
          <CardContent>
            <Typography variant="h5" sx={{ mb: 1 }}>
              Reprogramar muestra temporal
            </Typography>

            <Typography color="text.secondary" sx={{ mb: 3 }}>
              Modificá los datos de la muestra, su logística y seleccioná el
              nuevo período de exposición.
            </Typography>

            <Box component="form" onSubmit={handleSubmit(enviarFormulario)}>
              <Stack spacing={2.5}>
                {/* RESPONSABLE */}

                <Typography variant="h6">Datos del responsable</Typography>

                <TextField
                  label="Nombre y apellido"
                  {...register('nombreResponsable')}
                  error={!!errors.nombreResponsable}
                  helperText={errors.nombreResponsable?.message}
                  required
                  fullWidth
                />

                <TextField
                  label="Teléfono"
                  {...register('telefonoResponsable')}
                  error={!!errors.telefonoResponsable}
                  helperText={errors.telefonoResponsable?.message}
                  required
                  fullWidth
                />

                <TextField
                  label="Correo electrónico"
                  type="email"
                  {...register('emailResponsable')}
                  error={!!errors.emailResponsable}
                  helperText={errors.emailResponsable?.message}
                  required
                  fullWidth
                />

                {/* DATOS DE LA MUESTRA */}

                <Typography variant="h6">Datos de la muestra</Typography>

                <TextField
                  label="Título de la muestra"
                  {...register('tituloPropuesta')}
                  error={!!errors.tituloPropuesta}
                  helperText={errors.tituloPropuesta?.message}
                  required
                  fullWidth
                />

                <TextField
                  label="Público destinatario"
                  {...register('publico')}
                  error={!!errors.publico}
                  helperText={errors.publico?.message}
                  required
                  fullWidth
                />

                <TextField
                  label="Descripción"
                  {...register('descripcionMuestra')}
                  multiline
                  minRows={3}
                  fullWidth
                />

                <TextField
                  label="Fundamentación"
                  {...register('fundamentacionMuestra')}
                  multiline
                  minRows={3}
                  fullWidth
                />

                {/* INSTITUCIÓN */}

                <Typography variant="h6">Institución</Typography>

                <TextField
                  label="Nombre de la institución"
                  {...register('institucion')}
                  error={!!errors.institucion}
                  helperText={errors.institucion?.message}
                  fullWidth
                />

                <TextField
                  label="Correo electrónico de la institución"
                  type="email"
                  {...register('emailInstitucion')}
                  error={!!errors.emailInstitucion}
                  helperText={errors.emailInstitucion?.message}
                  fullWidth
                />

                {/* SALAS */}

                <Typography variant="h6">Salas de exposición</Typography>

                <Controller
                  name="salasIds"
                  control={control}
                  render={({ field }) => (
                    <FormControl
                      fullWidth
                      margin="normal"
                      error={!!errors.salasIds}
                    >
                      <FormLabel sx={{ mb: 1 }}>Salas disponibles</FormLabel>

                      {loadingSalas ? (
                        <Box
                          sx={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 1,
                          }}
                        >
                          <CircularProgress size={20} />
                          <Typography variant="body2">
                            Cargando salas...
                          </Typography>
                        </Box>
                      ) : salas.length === 0 ? (
                        <Typography variant="body2">
                          No hay salas disponibles.
                        </Typography>
                      ) : (
                        <Box
                          sx={{
                            display: 'flex',
                            flexDirection: 'column',
                          }}
                        >
                          {salas.map((sala) => {
                            const salaId = String(sala.id);

                            return (
                              <FormControlLabel
                                key={salaId}
                                control={
                                  <Checkbox
                                    checked={
                                      field.value?.includes(salaId) ?? false
                                    }
                                    onChange={() =>
                                      handleSalaChange(field, salaId)
                                    }
                                  />
                                }
                                label={`${sala.nombre} — Capacidad: ${sala.capacidad}`}
                              />
                            );
                          })}
                        </Box>
                      )}

                      <FormHelperText>
                        {errors.salasIds?.message}
                      </FormHelperText>
                    </FormControl>
                  )}
                />

                {/* PERÍODO DE EXPOSICIÓN */}

                <Typography variant="h6">Período de exposición</Typography>

                <Typography variant="body2" color="text.secondary">
                  Seleccioná las salas y luego el nuevo período de exposición.
                </Typography>

                <EventAvailabilityCalendar
                  ref={calendarRef}
                  salasIds={salasIds}
                  onEventConfigurationChange={handleEventConfigurationChange}
                />

                {errors.horario?.inicio && (
                  <Alert severity="error">
                    {errors.horario.inicio.message}
                  </Alert>
                )}

                {errors.horario?.fin && (
                  <Alert severity="error">{errors.horario.fin.message}</Alert>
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
                    <strong>Período seleccionado</strong>
                  </Typography>

                  <Typography>
                    <strong>Inicio:</strong> {formatearFecha(inicio)}
                  </Typography>

                  <Typography sx={{ mt: 1 }}>
                    <strong>Fin:</strong> {formatearFecha(fin)}
                  </Typography>
                </Box>

                {/* LOGÍSTICA */}

                <Typography variant="h6">
                  Logística de montaje y desmontaje
                </Typography>

                <Typography variant="subtitle1">Montaje</Typography>

                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                  <Box sx={{ flex: 1 }}>
                    <CampoFecha
                      control={control}
                      name="logisticaMuestraTemporal.fechaMontaje"
                      label="Fecha de inicio"
                      error={errors.logisticaMuestraTemporal?.fechaMontaje}
                    />
                  </Box>

                  <Box sx={{ flex: 1 }}>
                    <CampoHora
                      control={control}
                      name="logisticaMuestraTemporal.horaMontaje"
                      label="Hora de inicio"
                      error={errors.logisticaMuestraTemporal?.horaMontaje}
                    />
                  </Box>
                </Stack>

                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                  <Box sx={{ flex: 1 }}>
                    <CampoFecha
                      control={control}
                      name="logisticaMuestraTemporal.fechaMontajeHasta"
                      label="Fecha de finalización"
                      error={errors.logisticaMuestraTemporal?.fechaMontajeHasta}
                    />
                  </Box>

                  <Box sx={{ flex: 1 }}>
                    <CampoHora
                      control={control}
                      name="logisticaMuestraTemporal.horaMontajeHasta"
                      label="Hora de finalización"
                      error={errors.logisticaMuestraTemporal?.horaMontajeHasta}
                    />
                  </Box>
                </Stack>

                <Typography variant="subtitle1">Desmontaje</Typography>

                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                  <Box sx={{ flex: 1 }}>
                    <CampoFecha
                      control={control}
                      name="logisticaMuestraTemporal.fechaDesmontaje"
                      label="Fecha de inicio"
                      error={errors.logisticaMuestraTemporal?.fechaDesmontaje}
                    />
                  </Box>

                  <Box sx={{ flex: 1 }}>
                    <CampoHora
                      control={control}
                      name="logisticaMuestraTemporal.horaDesmontaje"
                      label="Hora de inicio"
                      error={errors.logisticaMuestraTemporal?.horaDesmontaje}
                    />
                  </Box>
                </Stack>

                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                  <Box sx={{ flex: 1 }}>
                    <CampoFecha
                      control={control}
                      name="logisticaMuestraTemporal.fechaDesmontajeHasta"
                      label="Fecha de finalización"
                      error={
                        errors.logisticaMuestraTemporal?.fechaDesmontajeHasta
                      }
                    />
                  </Box>

                  <Box sx={{ flex: 1 }}>
                    <CampoHora
                      control={control}
                      name="logisticaMuestraTemporal.horaDesmontajeHasta"
                      label="Hora de finalización"
                      error={
                        errors.logisticaMuestraTemporal?.horaDesmontajeHasta
                      }
                    />
                  </Box>
                </Stack>

                {/* IMÁGENES */}

                <Typography variant="h6">Imágenes de la muestra</Typography>

                <Controller
                  name="imagenes"
                  control={control}
                  render={({ field }) => (
                    <ImageUpload
                      imagenes={field.value || []}
                      onChange={(updater) => {
                        const actuales = field.value || [];

                        field.onChange(
                          typeof updater === 'function'
                            ? updater(actuales)
                            : updater
                        );
                      }}
                      imagenesExistentes={imagenesExistentes || []}
                      onEliminarExistente={(url) => {
                        const actuales = watch('urlImagenes') || [];

                        setValue(
                          'urlImagenes',
                          actuales.filter((imagen) => imagen !== url),
                          {
                            shouldDirty: true,
                            shouldValidate: true,
                          }
                        );
                      }}
                    />
                  )}
                />

                {/* DIFUSIÓN */}

                <Typography variant="h6">Difusión</Typography>

                <Controller
                  name="requiereDifusion"
                  control={control}
                  render={({ field }) => (
                    <FormControlLabel
                      control={
                        <Checkbox
                          checked={field.value}
                          onChange={(event) =>
                            field.onChange(event.target.checked)
                          }
                        />
                      }
                      label="Requiere difusión"
                    />
                  )}
                />

                <Controller
                  name="solicitarAsistenciaDifusion"
                  control={control}
                  render={({ field }) => (
                    <FormControlLabel
                      control={
                        <Checkbox
                          checked={field.value}
                          onChange={(event) =>
                            field.onChange(event.target.checked)
                          }
                        />
                      }
                      label="Solicitar asistencia para la difusión"
                    />
                  )}
                />

                {/* GUARDAR */}

                <Button
                  type="submit"
                  variant="contained"
                  fullWidth
                  disabled={!isValid || guardando}
                >
                  {guardando ? (
                    <CircularProgress size={24} color="inherit" />
                  ) : (
                    'Guardar reprogramación'
                  )}
                </Button>
              </Stack>
            </Box>
          </CardContent>
        </Card>
      </Box>
    </LocalizationProvider>
  );
};

export default ReprogramarMuestra;
