import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Checkbox,
  CircularProgress,
  FormControlLabel,
  Stack,
  TextField,
  Typography,
} from '@mui/material';

import { Controller, useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';

import { authService } from '../../lib/auth';
import useNotifications from '../hooks/notification/useNotifications';
import { API_URL } from '../../services/api';
import EventResourceSelector from '../ResourceSelector';
import ImageUpload from '../ImageUpload';

// Validaciones del formulario.
const schema = z.object({
  NombreyApellidoSolicitante: z
    .string()
    .trim()
    .min(3, 'Mínimo 3 caracteres'),

  TelefonoSolicitante: z
    .string()
    .min(10, 'Mínimo 10 caracteres')
    .max(15, 'Máximo 15 caracteres'),

  EmailSolicitante: z
    .string()
    .trim()
    .min(1, 'Ingresá el correo electrónico')
    .email('Ingresá un correo electrónico válido'),

  Institucion: z.string().trim().min(1, 'Ingrese la institución'),

  TituloEvento: z.string().trim().min(1, 'Ingresá el título del evento'),

  DescripcionEvento: z.string().optional(),

  FundamentacionEvento: z.string().optional(),

  TipoPublico: z.string().trim().min(1, 'Ingrese el tipo de público'),

  ConcurrenciaEstimada: z.coerce
    .number()
    .positive('La concurrencia debe ser mayor a 0')
    .int('La concurrencia debe ser un número entero'),

  RequiereDifusion: z.boolean(),

  SolicitarAsistenciaDifusion: z.boolean(),

  urlImagenes: z.array(z.string()),

  imagenes: z.array(z.instanceof(File)),
});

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
  RequiereDifusion: false,
  SolicitarAsistenciaDifusion: false,
  urlImagenes: [],
  imagenes: [],
};

const FormularioCompletarEvento = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const notifications = useNotifications();

  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');

  const [eventoId, setEventoId] = useState('');

  const [horarioOriginal, setHorarioOriginal] = useState({
    inicio: '',
    fin: '',
  });

  const [tipoEventoOriginal, setTipoEventoOriginal] = useState('0');
  const [salas, setSalas] = useState([]);
  const [rrule, setRrule] = useState(null);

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

  const formulario = watch();

  // Cargar los datos de la actividad creada por Dirección.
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
              ? String(evento.cantidadEstimada)
              : '',
          RequiereDifusion: evento.requiereDifusion ?? false,
          SolicitarAsistenciaDifusion: evento.solicitaFlyer ?? false,
          urlImagenes: evento.urlImagenes ?? [],
          imagenes: [],
        });

        // Fechas acordadas con Dirección.
        setHorarioOriginal({
          inicio: evento.horario?.inicio ?? '',
          fin: evento.horario?.fin ?? '',
        });

        setTipoEventoOriginal(String(evento.tipoEvento ?? 0));
        setSalas(evento.salaDtos ?? []);
        setRrule(evento.rRule ?? null);

        setRecursosSeleccionados(evento.recursos ?? []);
      } catch (err) {
        setError(err.message || 'Ocurrió un error al cargar el evento.');
      } finally {
        setCargando(false);
      }
    };

    if (id) obtenerEvento();
  }, [id, reset]);

  // Consultar recursos disponibles para el horario acordado.
  useEffect(() => {
    const obtenerRecursos = async () => {
      if (!horarioOriginal.inicio || !horarioOriginal.fin) {
        setRecursosDisponibles([]);
        return;
      }

      try {
        const params = new URLSearchParams({
          inicio: horarioOriginal.inicio,
          fin: horarioOriginal.fin,
        });

        if (rrule) {
          params.append('rrule', rrule);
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

    if (!cargando) obtenerRecursos();
  }, [horarioOriginal, rrule, cargando]);

  // Enviar formulario.
  const enviarFormulario = async (data) => {
    if (!horarioOriginal.inicio || !horarioOriginal.fin) {
      notifications.error('El evento no tiene un horario válido.');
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
      formData.append('DescripcionEvento', data.DescripcionEvento);
      formData.append('FundamentacionEvento', data.FundamentacionEvento);
      formData.append('TipoPublico', data.TipoPublico);

      formData.append(
        'ConcurrenciaEstimada',
        String(data.ConcurrenciaEstimada)
      );

      formData.append('RequiereDifusion', String(data.RequiereDifusion));

      formData.append(
        'SolicitarAsistenciaDifusion',
        String(data.SolicitarAsistenciaDifusion)
      );

      // Mantener las fechas acordadas con Dirección.
      formData.append('Inicio', horarioOriginal.inicio);
      formData.append('Fin', horarioOriginal.fin);

      // Mantener las salas asignadas.
      salas.forEach((sala) => {
        formData.append('SalasIds', sala.id);
      });

      // Mantener las imágenes existentes que no se quitaron.
      data.urlImagenes.forEach((url) => {
        formData.append('UrlImagenes', url);
      });

      // Adjuntar imágenes nuevas.
      data.imagenes.forEach((imagen) => {
        formData.append('imagenes', imagen);
      });

      // Eliminar recursos duplicados antes de enviarlos.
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

      // Enviar cada RecursoId una sola vez.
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
        throw new Error(mensaje || 'No se pudo registrar el evento.');
      }

      notifications.success('El formulario se completó correctamente.');
      reset(valoresIniciales);
      setRecursosSeleccionados([]);
    } catch (err) {
      notifications.error(err.message || 'Ocurrió un error.');
    } finally {
      setGuardando(false);
    }
  };

  const formatearFecha = (fecha) => {
    if (!fecha) return 'No disponible';

    const valor = new Date(fecha);

    if (Number.isNaN(valor.getTime())) return fecha;

    return valor.toLocaleString('es-AR', {
      dateStyle: 'short',
      timeStyle: 'short',
    });
  };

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

  return (
    <Box sx={{ maxWidth: 900, mx: 'auto', p: { xs: 2, md: 4 } }}>
      <Card>
        <CardContent>
          <Typography variant="h5" sx={{ mb: 1 }}>
            Completar formulario del evento
          </Typography>

          <Typography color="text.secondary" sx={{ mb: 3 }}>
            Completá los datos solicitados. La fecha, el horario y las salas
            fueron acordados previamente con Dirección.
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
                required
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
                required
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
                  htmlInput: { min: 1 },
                }}
                required
                fullWidth
              />

              <Typography variant="h6">Fecha y horario acordados</Typography>

              <TextField
                label="Inicio"
                value={formatearFecha(horarioOriginal.inicio)}
                InputProps={{ readOnly: true }}
                fullWidth
              />

              <TextField
                label="Fin"
                value={formatearFecha(horarioOriginal.fin)}
                InputProps={{ readOnly: true }}
                fullWidth
              />

              <Typography variant="h6">Salas asignadas</Typography>

              {salas.length > 0 ? (
                <Stack spacing={1}>
                  {salas.map((sala) => (
                    <Alert severity="info" key={sala.id}>
                      {sala.nombre}
                    </Alert>
                  ))}
                </Stack>
              ) : (
                <Alert severity="warning">
                  No hay salas asignadas en los datos recibidos.
                </Alert>
              )}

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
                    imagenesExistentes={formulario.urlImagenes || []}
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
                        onChange={(e) => field.onChange(e.target.checked)}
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
                        onChange={(e) => field.onChange(e.target.checked)}
                      />
                    }
                    label="Solicitar asistencia para la difusión"
                  />
                )}
              />

              <Button
                type="submit"
                variant="contained"
                disabled={!isValid || guardando}
                fullWidth
              >
                {guardando ? (
                  <CircularProgress size={24} color="inherit" />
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

export default FormularioCompletarEvento;
