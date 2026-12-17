import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Checkbox,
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

import { authService } from '../../lib/auth';
import useNotifications from '../hooks/notification/useNotifications';
import { API_URL } from '../../services/api';

import EventResourceSelector from '../ResourceSelector';
import ImageUpload from '../ImageUpload';
import EventAvailabilityCalendar from './EventAvailabilityCalendar';
import { validarRecurrenciaEvento } from './eventsService';

// =========================================================
// VALIDACIONES
// =========================================================

const schema = z.object({
  NombreyApellidoSolicitante: z.string().trim().min(3, 'Mínimo 3 caracteres'),

  TelefonoSolicitante: z
    .string()
    .min(10, 'Mínimo 10 caracteres')
    .max(15, 'Máximo 15 caracteres'),

  EmailSolicitante: z.string().email('Ingresá un correo electrónico válido'),

  Institucion: z.string().min(1, 'Ingresá la institución'),

  TituloEvento: z.string().min(1, 'Ingresá el título del evento'),

  DescripcionEvento: z.string().optional(),

  FundamentacionEvento: z.string().optional(),

  TipoPublico: z.string().min(1, 'Ingresá el tipo de público'),

  ConcurrenciaEstimada: z.coerce
    .number()
    .positive('La concurrencia debe ser mayor a 0')
    .int('La concurrencia debe ser un número entero'),

  Inicio: z.string().min(1, 'Seleccione un horario'),

  Fin: z.string().min(1, 'Seleccione un horario'),

  SalasIds: z.array(z.string()).min(1, 'Seleccione al menos una sala'),

  RequiereDifusion: z.boolean(),

  SolicitarAsistenciaDifusion: z.boolean(),

  RRule: z.string().nullable().default(null),

  MotivoReprogramacion: z.string().optional(),

  urlImagenes: z.array(z.string()),

  imagenes: z.array(z.instanceof(File)),
});

// =========================================================
// VALORES INICIALES
// =========================================================

const valoresIniciales = {
  NombreyApellidoSolicitante: '',
  TelefonoSolicitante: '',
  EmailSolicitante: '',
  Institucion: '',
  TituloEvento: '',
  DescripcionEvento: '',
  FundamentacionEvento: '',
  TipoPublico: '',
  ConcurrenciaEstimada: '',
  Inicio: '',
  Fin: '',
  SalasIds: [],
  RequiereDifusion: false,
  SolicitarAsistenciaDifusion: false,
  RRule: null,
  MotivoReprogramacion: '',
  urlImagenes: [],
  imagenes: [],
};

const ReprogramarEvento = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const notifications = useNotifications();

  const calendarRef = useRef(null);

  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');

  const [eventoId, setEventoId] = useState('');
  const [tipoEventoOriginal, setTipoEventoOriginal] = useState('0');

  const [salas, setSalas] = useState([]);
  const [loadingSalas, setLoadingSalas] = useState(true);

  const [recursosDisponibles, setRecursosDisponibles] = useState([]);
  const [recursosSeleccionados, setRecursosSeleccionados] = useState([]);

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

  const inicio = watch('Inicio');
  const fin = watch('Fin');
  const rrule = watch('RRule');
  const salasIds = watch('SalasIds');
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
  // CARGAR DATOS DEL EVENTO
  // =========================================================

  useEffect(() => {
    const obtenerEvento = async () => {
      try {
        setCargando(true);
        setError('');

        const response = await authService.authenticatedFetch(
          `${API_URL}/api/v1/Eventos/${id}`,
          { method: 'GET' }
        );

        if (!response.ok) {
          throw new Error('No se pudo cargar el evento.');
        }

        const resultado = await response.json();
        const evento = resultado?.data;

        if (!evento) {
          throw new Error('No se encontró el evento.');
        }

        setEventoId(evento.id);

        const salasEvento = evento.salaDtos ?? [];
        const salasSeleccionadas = salasEvento.map((sala) => String(sala.id));

        reset({
          NombreyApellidoSolicitante: evento.nombreyApellidoResponsable ?? '',

          TelefonoSolicitante: evento.telefonoResponsable?.valor ?? '',

          EmailSolicitante: evento.emailResponsable?.valor ?? '',

          Institucion: evento.institucion ?? '',

          TituloEvento: evento.titulo ?? '',

          DescripcionEvento: evento.descripcionEvento ?? '',

          FundamentacionEvento: evento.fundamentacionEvento ?? '',

          TipoPublico: evento.tipoPublico ?? '',

          ConcurrenciaEstimada:
            evento.cantidadEstimada != null
              ? Number(evento.cantidadEstimada)
              : '',

          Inicio: evento.horario?.inicio ?? '',

          Fin: evento.horario?.fin ?? '',

          SalasIds: salasSeleccionadas,

          RequiereDifusion: evento.requiereDifusion ?? false,

          SolicitarAsistenciaDifusion: evento.solicitaFlyer ?? false,

          RRule: evento.rRule ?? null,

          MotivoReprogramacion: '',

          urlImagenes: evento.urlImagenes ?? [],

          imagenes: [],
        });

        setTipoEventoOriginal(String(evento.tipoEvento ?? 0));

        // Precargar recursos con el formato que espera EventResourceSelector.
        setRecursosSeleccionados(
          (evento.recursos ?? []).map((item) => ({
            RecursoId: item.recursoId,
            CantidadAsignada: item.cantidadAsignada,
          }))
        );
      } catch (err) {
        setError(err.message || 'Ocurrió un error al cargar el evento.');
      } finally {
        setCargando(false);
      }
    };

    if (id) {
      obtenerEvento();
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

    // Al cambiar las salas, se debe seleccionar nuevamente el horario.
    setValue('Inicio', '', {
      shouldValidate: true,
      shouldDirty: true,
    });

    setValue('Fin', '', {
      shouldValidate: true,
      shouldDirty: true,
    });

    setValue('RRule', null, {
      shouldValidate: true,
      shouldDirty: true,
    });

    setRecursosSeleccionados([]);
  };

  // =========================================================
  // CAMBIAR CONFIGURACIÓN DEL HORARIO DESDE EL CALENDARIO
  // =========================================================

  const handleEventConfigurationChange = async (configuracion) => {
    const nuevoInicio =
      configuracion.fechaInicio && configuracion.horaInicio
        ? `${configuracion.fechaInicio}T${configuracion.horaInicio}`
        : '';

    const nuevoFin =
      configuracion.fechaFin && configuracion.horaFin
        ? `${configuracion.fechaFin}T${configuracion.horaFin}`
        : '';

    if (configuracion.recurrencia) {
      try {
        const validacion = await validarRecurrenciaEvento({
          inicio: nuevoInicio,
          fin: nuevoFin,
          rrule: configuracion.recurrencia,
          salasIds,
          eventoIdExcluir: id,
        });

        if (!validacion.esValida) {
          notifications.error(validacion.mensaje);
          return false;
        }
      } catch (error) {
        console.error('Error al validar la recurrencia:', error);
        notifications.error('No se pudo validar la recurrencia.');
        return false;
      }
    }

    setValue('Inicio', nuevoInicio, {
      shouldValidate: true,
      shouldDirty: true,
    });

    setValue('Fin', nuevoFin, {
      shouldValidate: true,
      shouldDirty: true,
    });

    setValue('RRule', configuracion.recurrencia || null, {
      shouldValidate: true,
      shouldDirty: true,
    });

    setRecursosSeleccionados([]);
    return true;
  };

  // =========================================================
  // CONSULTAR RECURSOS DISPONIBLES
  // =========================================================

  useEffect(() => {
    const obtenerDisponibilidadRecursos = async () => {
      if (!inicio || !fin) {
        setRecursosDisponibles([]);
        return;
      }

      try {
        const params = new URLSearchParams({
          inicio,
          fin,
        });

        if (rrule) {
          params.append('rrule', rrule);
        }

        // Excluir el evento actual al consultar recursos disponibles.
        if (id) {
          params.append('eventoIdExcluir', id);
        }

        const response = await authService.authenticatedFetch(
          `${API_URL}/api/v1/Recurso/disponibilidad?${params.toString()}`,
          { method: 'GET' }
        );

        if (!response.ok) {
          throw new Error('No se pudieron consultar los recursos.');
        }

        const resultado = await response.json();

        setRecursosDisponibles(resultado?.data ?? []);
      } catch (err) {
        setRecursosDisponibles([]);

        notifications.error(
          err.message || 'Error al consultar los recursos disponibles.'
        );
      }
    };

    if (!cargando) {
      obtenerDisponibilidadRecursos();
    }
  }, [inicio, fin, rrule, cargando, id]);

  // =========================================================
  // ENVIAR REPROGRAMACIÓN
  // =========================================================

  const enviarFormulario = async (data) => {
    if (!data.Inicio || !data.Fin) {
      notifications.error('Seleccioná un nuevo horario para el evento.');
      return;
    }

    if (!data.SalasIds || data.SalasIds.length === 0) {
      notifications.error('El evento debe tener al menos una sala.');
      return;
    }

    try {
      setGuardando(true);

      const formData = new FormData();

      formData.append('EventoId', eventoId);

      formData.append(
        'NombreyApellidoSolicitante',
        data.NombreyApellidoSolicitante
      );

      formData.append('TelefonoSolicitante', data.TelefonoSolicitante);

      formData.append('EmailSolicitante', data.EmailSolicitante);

      formData.append('Institucion', data.Institucion);

      formData.append('TipoEvento', tipoEventoOriginal);

      formData.append('TituloEvento', data.TituloEvento);

      formData.append('DescripcionEvento', data.DescripcionEvento || '');

      formData.append('FundamentacionEvento', data.FundamentacionEvento || '');

      formData.append('TipoPublico', data.TipoPublico);

      formData.append(
        'ConcurrenciaEstimada',
        String(data.ConcurrenciaEstimada)
      );

      formData.append('Inicio', data.Inicio);

      formData.append('Fin', data.Fin);

      formData.append('RequiereDifusion', String(data.RequiereDifusion));

      formData.append(
        'SolicitarAsistenciaDifusion',
        String(data.SolicitarAsistenciaDifusion)
      );

      if (data.RRule) {
        formData.append('RRule', data.RRule);
      }

      if (data.MotivoReprogramacion) {
        formData.append('MotivoReprogramacion', data.MotivoReprogramacion);
      }

      // Salas seleccionadas.
      data.SalasIds.forEach((salaId) => {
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

      // Evitar recursos duplicados.
      const recursosUnicos = new Map();

      recursosSeleccionados.forEach((recurso) => {
        const recursoId = recurso.RecursoId ?? recurso.recursoId ?? recurso.id;

        if (!recursoId) return;

        recursosUnicos.set(recursoId, {
          RecursoId: recursoId,
          CantidadAsignada:
            recurso.CantidadAsignada ?? recurso.cantidadAsignada ?? 1,
        });
      });

      Array.from(recursosUnicos.values()).forEach((recurso, index) => {
        formData.append(`Recursos[${index}].RecursoId`, recurso.RecursoId);

        formData.append(
          `Recursos[${index}].CantidadAsignada`,
          String(recurso.CantidadAsignada)
        );
      });

      const response = await authService.authenticatedFetch(
        `${API_URL}/api/v1/Eventos/update-evento`,
        {
          method: 'PUT',
          body: formData,
        }
      );

      if (!response.ok) {
        const mensaje = await response.text();

        throw new Error(mensaje || 'No se pudo reprogramar el evento.');
      }

      notifications.showAction(
        'Evento reprogramado',
        '¿Querés ver el detalle del evento?',
        {
          severity: 'success',
          actionText: 'Ver detalle',
          onAction: () => navigate(`/event-details/${eventoId}`),
        }
      );
    } catch (err) {
      notifications.error(
        err.message || 'Ocurrió un error al reprogramar el evento.'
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
    <Box sx={{ maxWidth: 900, mx: 'auto', p: { xs: 2, md: 4 } }}>
      <Card>
        <CardContent>
          <Typography variant="h5" sx={{ mb: 1 }}>
            Reprogramar evento
          </Typography>

          <Typography color="text.secondary" sx={{ mb: 3 }}>
            Modificá los datos necesarios y seleccioná el nuevo horario
            disponible para el evento.
          </Typography>

          <Box component="form" onSubmit={handleSubmit(enviarFormulario)}>
            <Stack spacing={2.5}>
              <Typography variant="h6">Datos del responsable</Typography>

              <TextField
                label="Nombre y apellido"
                {...register('NombreyApellidoSolicitante')}
                error={!!errors.NombreyApellidoSolicitante}
                helperText={errors.NombreyApellidoSolicitante?.message}
                required
                fullWidth
              />

              <TextField
                label="Teléfono"
                {...register('TelefonoSolicitante')}
                error={!!errors.TelefonoSolicitante}
                helperText={errors.TelefonoSolicitante?.message}
                fullWidth
              />

              <TextField
                label="Correo electrónico"
                type="email"
                {...register('EmailSolicitante')}
                error={!!errors.EmailSolicitante}
                helperText={errors.EmailSolicitante?.message}
                required
                fullWidth
              />

              <TextField
                label="Institución"
                {...register('Institucion')}
                error={!!errors.Institucion}
                helperText={errors.Institucion?.message}
                fullWidth
              />

              <Typography variant="h6">Datos del evento</Typography>

              <TextField
                label="Título del evento"
                {...register('TituloEvento')}
                error={!!errors.TituloEvento}
                helperText={errors.TituloEvento?.message}
                required
                fullWidth
              />

              <TextField
                label="Descripción"
                {...register('DescripcionEvento')}
                multiline
                minRows={3}
                fullWidth
              />

              <TextField
                label="Fundamentación"
                {...register('FundamentacionEvento')}
                multiline
                minRows={3}
                fullWidth
              />

              <TextField
                label="Tipo de público"
                {...register('TipoPublico')}
                error={!!errors.TipoPublico}
                helperText={errors.TipoPublico?.message}
                required
                fullWidth
              />

              <TextField
                label="Concurrencia estimada"
                type="number"
                {...register('ConcurrenciaEstimada')}
                error={!!errors.ConcurrenciaEstimada}
                helperText={errors.ConcurrenciaEstimada?.message}
                slotProps={{
                  htmlInput: {
                    min: 1,
                    step: 1,
                  },
                }}
                required
                fullWidth
              />

              {/* SELECCIÓN DE SALAS: IGUAL QUE EN FORMULARIO DE EVENTOS */}

              <Controller
                name="SalasIds"
                control={control}
                render={({ field }) => (
                  <FormControl
                    fullWidth
                    margin="normal"
                    error={!!errors.SalasIds}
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

                    <FormHelperText>{errors.SalasIds?.message}</FormHelperText>
                  </FormControl>
                )}
              />

              <Typography variant="h6">Seleccionar nuevo horario</Typography>

              <Typography variant="body2" color="text.secondary">
                Seleccioná primero las salas y después el nuevo horario
                disponible. El evento actual se excluye de la consulta de
                disponibilidad.
              </Typography>

              <EventAvailabilityCalendar
                ref={calendarRef}
                salasIds={salasIds}
                eventoIdExcluir={id}
                onEventConfigurationChange={handleEventConfigurationChange}
              />

              {errors.Inicio && (
                <Alert severity="error">{errors.Inicio.message}</Alert>
              )}

              {errors.Fin && (
                <Alert severity="error">{errors.Fin.message}</Alert>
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
                  <strong>Nuevo horario seleccionado</strong>
                </Typography>

                <Typography>
                  <strong>Inicio:</strong> {formatearFecha(inicio)}
                </Typography>

                <Typography sx={{ mt: 1 }}>
                  <strong>Fin:</strong> {formatearFecha(fin)}
                </Typography>
              </Box>

              <TextField
                label="Motivo de la reprogramación"
                {...register('MotivoReprogramacion')}
                multiline
                minRows={2}
                fullWidth
              />

              <Typography variant="h6">Recursos</Typography>

              <EventResourceSelector
                recursos={recursosDisponibles}
                value={recursosSeleccionados}
                onChange={setRecursosSeleccionados}
              />

              <Typography variant="h6">Imágenes del evento</Typography>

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

              <Controller
                name="RequiereDifusion"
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
                name="SolicitarAsistenciaDifusion"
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

              <Button
                type="submit"
                variant="contained"
                size="large"
                disabled={!isValid || guardando}
                sx={{ alignSelf: 'flex-end' }}
              >
                {guardando ? (
                  <CircularProgress size={20} color="inherit" />
                ) : (
                  'Enviar'
                )}
              </Button>
            </Stack>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
};

export default ReprogramarEvento;
