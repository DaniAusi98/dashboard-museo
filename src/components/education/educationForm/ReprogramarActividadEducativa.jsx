import * as React from 'react';
import { useEffect, useRef, useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { useNavigate, useParams } from 'react-router-dom';

import ActividadEducativaAvailabilityCalendar from './ActividadEducativaAvailabilityCalendar';
import { API_URL } from '../../../services/api';
import { authService } from '../../../lib/auth';
import useNotifications from '../../hooks/notification/useNotifications';
import { validarRecurrenciaActividadEducativa } from './actividadEducativaService';

import ImageUpload from '../../ImageUpload';
import EventResourceSelector from '../../ResourceSelector';

import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined';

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
  MenuItem,
  Radio,
  RadioGroup,
  Select,
  TextField,
  Typography,
  IconButton,
} from '@mui/material';

import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';

const schema = z.object({
  Titulo: z.string().min(3, 'Mínimo 3 caracteres'),

  TipoActividadEducativa: z.enum(
    ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12'],
    'Seleccione un tipo de actividad válido'
  ),

  ProyectoVinculadaId: z.string().min(1, 'Seleccione un proyecto vinculado'),

  InstitucionVinculada: z.string().min(1, 'Ingrese la institución vinculada'),

  PublicoObjetivo: z.string().min(1, 'Indique el público objetivo'),

  Observaciones: z.string().optional(),

  Inicio: z.string().min(1, 'Seleccione un horario'),

  Fin: z.string().min(1, 'Seleccione un horario'),

  SalasIds: z.array(z.string()).min(1, 'Seleccione al menos una sala'),

  CantidadAsistentes: z.union([
    z.literal(''),
    z.coerce
      .number()
      .positive('La concurrencia debe ser mayor a 0')
      .pipe(z.int('La concurrencia debe ser un número entero')),
  ]),

  RequiereDifusion: z.boolean(),

  SolicitarAsistenciaDifusion: z.boolean(),

  RRule: z.string().nullable().default(null),
});

const tipoActividadEducativa = [
  { value: '0', label: 'Conferencia' },
  { value: '1', label: 'Taller' },
  { value: '2', label: 'Seminario' },
  { value: '3', label: 'Exposición' },
  { value: '4', label: 'Charla' },
  { value: '5', label: 'Paneles' },
  { value: '6', label: 'Presentación' },
  { value: '7', label: 'Jornadas' },
  { value: '8', label: 'Defensa de tesis' },
  { value: '9', label: 'Curso de capacitación' },
  { value: '10', label: 'Conversatorio' },
  { value: '11', label: 'Cine debate' },
  { value: '12', label: 'Otros' },
];

const obtenerTipoActividad = (tipo) => {
  const encontrado = tipoActividadEducativa.find((item) => item.label === tipo);

  if (encontrado) return encontrado.value;

  if (tipo !== undefined && tipo !== null && /^\d+$/.test(String(tipo))) {
    return String(tipo);
  }

  return '';
};

const obtenerFechaLocal = (fecha) => {
  return fecha ? String(fecha).slice(0, 16) : '';
};

const obtenerUrlImagen = (url) => {
  if (!url) return '';

  if (url.startsWith('http://') || url.startsWith('https://')) {
    return url;
  }

  return `${API_URL}${url.startsWith('/') ? '' : '/'}${url}`;
};

export default function ReprogramarActividadEducativa() {
  const { id } = useParams();
  const navigate = useNavigate();

  const notifications = useNotifications();
  const calendarRef = useRef(null);

  const [actividad, setActividad] = useState(null);

  const [loadingActividad, setLoadingActividad] = useState(true);

  const [salas, setSalas] = useState([]);
  const [loadingSalas, setLoadingSalas] = useState(true);

  const [proyectosEducativos, setProyectosEducativos] = useState([]);
  const [loadingProyectos, setLoadingProyectos] = useState(true);

  const [imagenesExistentes, setImagenesExistentes] = useState([]);
  const [imagenesNuevas, setImagenesNuevas] = useState([]);

  const [recursosDisponibles, setRecursosDisponibles] = useState([]);
  const [recursosSeleccionados, setRecursosSeleccionados] = useState([]);

  const {
    register,
    control,
    handleSubmit,
    reset,
    getValues,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    mode: 'onSubmit',
    reValidateMode: 'onChange',
    defaultValues: {
      Titulo: '',
      TipoActividadEducativa: '',
      ProyectoVinculadaId: '',
      InstitucionVinculada: '',
      PublicoObjetivo: '',
      Observaciones: '',
      CantidadAsistentes: '',
      Inicio: '',
      Fin: '',
      SalasIds: [],
      RequiereDifusion: false,
      SolicitarAsistenciaDifusion: false,
      RRule: null,
    },
  });

  const salasIds = watch('SalasIds');
  const inicio = watch('Inicio');
  const fin = watch('Fin');
  const rrule = watch('RRule');

  // =====================================================
  // OBTENER ACTIVIDAD
  // =====================================================

  useEffect(() => {
    const obtenerActividad = async () => {
      try {
        setLoadingActividad(true);

        const response = await authService.authenticatedFetch(
          `${API_URL}/api/v1/ActividadEducativa/${id}`,
          { method: 'GET' }
        );

        if (!response.ok) {
          throw new Error('Error al obtener la actividad educativa');
        }

        const result = await response.json();
        const data = result?.data;

        if (!data) {
          throw new Error('No se encontraron los datos de la actividad');
        }

        setActividad(data);

        reset({
          Titulo: data.titulo ?? '',

          TipoActividadEducativa: obtenerTipoActividad(
            data.tipoActividadEducativa
          ),

          ProyectoVinculadaId: data.proyectoVinculado?.id ?? '',

          InstitucionVinculada: data.institucionVinculada ?? '',

          PublicoObjetivo: data.publicoObjetivo ?? '',

          Observaciones: data.observaciones ?? '',

          CantidadAsistentes: data.cantidadPersonas ?? '',

          Inicio: obtenerFechaLocal(data.timeSlot?.inicio),

          Fin: obtenerFechaLocal(data.timeSlot?.fin),

          SalasIds: data.salas?.map((sala) => sala.id) ?? [],

          RequiereDifusion: data.requiereDifusion ?? false,

          SolicitarAsistenciaDifusion:
            data.solicitarAsistenciaDifusion ?? false,

          RRule: data.rRule ?? null,
        });

        // Precargar los recursos de la actividad.
        setRecursosSeleccionados(
          (data.recursos ?? []).map((recurso) => ({
            RecursoId: recurso.recursoId,
            CantidadAsignada: recurso.cantidadAsignada,
          }))
        );

        setImagenesExistentes(data.urlImagenes ?? []);
      } catch (error) {
        console.error('Error obteniendo actividad:', error);

        notifications.error('No se pudo obtener la actividad educativa.');
      } finally {
        setLoadingActividad(false);
      }
    };

    if (id) {
      obtenerActividad();
    }
  }, [id]);

  // =====================================================
  // OBTENER SALAS
  // =====================================================

  useEffect(() => {
    const obtenerSalas = async () => {
      try {
        setLoadingSalas(true);

        const response = await authService.authenticatedFetch(
          `${API_URL}/api/v1/ActividadEducativa/salas-disponibles-actEducativas`,
          { method: 'GET' }
        );

        if (!response.ok) {
          throw new Error('Error al obtener las salas');
        }

        const result = await response.json();

        setSalas(result?.data?.items ?? []);
      } catch (error) {
        console.error('Error obteniendo salas:', error);
        setSalas([]);
      } finally {
        setLoadingSalas(false);
      }
    };

    obtenerSalas();
  }, []);

  // =====================================================
  // OBTENER PROYECTOS
  // =====================================================

  useEffect(() => {
    const obtenerProyectosEducativos = async () => {
      try {
        setLoadingProyectos(true);

        const response = await authService.authenticatedFetch(
          `${API_URL}/api/v1/ActividadEducativa/proyectos-educativos`,
          { method: 'GET' }
        );

        if (!response.ok) {
          throw new Error('Error al obtener los proyectos educativos');
        }

        const result = await response.json();

        setProyectosEducativos(result?.data ?? []);
      } catch (error) {
        console.error('Error obteniendo proyectos:', error);
        setProyectosEducativos([]);

        notifications.error('No se pudieron obtener los proyectos educativos.');
      } finally {
        setLoadingProyectos(false);
      }
    };

    obtenerProyectosEducativos();
  }, []);

  // =====================================================
  // CAMBIO DE SALAS
  // =====================================================

  const handleSalaChange = (field, salaId) => {
    const value = field.value ?? [];

    const nuevasSalas = value.includes(salaId)
      ? value.filter((id) => id !== salaId)
      : [...value, salaId];

    field.onChange(nuevasSalas);

    // Al cambiar las salas, hay que seleccionar nuevamente
    // la programación para comprobar su disponibilidad.
    setValue('Inicio', '');
    setValue('Fin', '');
    setValue('RRule', null);

    setRecursosSeleccionados([]);
    setRecursosDisponibles([]);
  };

  // =====================================================
  // SELECCIONAR NUEVO HORARIO
  // =====================================================

  const handleActEducationConfigurationChange = async (configuracion) => {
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
        const validacion = await validarRecurrenciaActividadEducativa({
          inicio: nuevoInicio,
          fin: nuevoFin,
          rrule: configuracion.recurrencia,
          salasIds,
          actividadEducativaIdExcluir: id,
        });

        if (!validacion.esValida) {
          notifications.error(validacion.mensaje);
          return false;
        }
      } catch (error) {
        console.error(
          'Error al validar la recurrencia de la actividad educativa:',
          error
        );
        notifications.error(
          'No se pudo validar la recurrencia de la actividad educativa.'
        );
        return false;
      }
    }

    reset(
      {
        ...getValues(),
        Inicio: nuevoInicio,
        Fin: nuevoFin,
        RRule: configuracion.recurrencia || null,
      },
      {
        keepErrors: true,
        keepDirty: true,
        keepTouched: true,
      }
    );

    return true;
  };

  // =====================================================
  // IMÁGENES EXISTENTES
  // =====================================================

  const handleEliminarImagenExistente = (url) => {
    setImagenesExistentes((actuales) =>
      actuales.filter((imagen) => imagen !== url)
    );
  };

  // =====================================================
  // CONSULTAR DISPONIBILIDAD DE RECURSOS
  // =====================================================

  useEffect(() => {
    const obtenerDisponibilidadRecursos = async () => {
      if (!inicio || !fin || loadingActividad) {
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

        // Excluir la actividad educativa que se está reprogramando.
        if (id) {
          params.append('eventoIdExcluir', id);
        }

        const response = await authService.authenticatedFetch(
          `${API_URL}/api/v1/Recurso/disponibilidad?${params.toString()}`,
          { method: 'GET' }
        );

        if (!response.ok) {
          throw new Error('Error al obtener disponibilidad de recursos');
        }

        const result = await response.json();

        setRecursosDisponibles(result?.data ?? []);
      } catch (error) {
        console.error('Error obteniendo recursos:', error);

        setRecursosDisponibles([]);

        notifications.error(
          'No se pudo obtener la disponibilidad de recursos.'
        );
      }
    };

    obtenerDisponibilidadRecursos();
  }, [inicio, fin, rrule, loadingActividad, id]);

  // =====================================================
  // SUBMIT
  // =====================================================

  const onSubmit = async (data) => {
    try {
      const formData = new FormData();

      formData.append('ActividadEducativaId', id);

      formData.append('Titulo', data.Titulo);

      formData.append('TipoActividadEducativa', data.TipoActividadEducativa);

      formData.append('ProyectoVinculadaId', data.ProyectoVinculadaId);

      formData.append('InstitucionVinculada', data.InstitucionVinculada);

      formData.append('PublicoObjetivo', data.PublicoObjetivo);

      formData.append('Observaciones', data.Observaciones ?? '');

      formData.append('Inicio', data.Inicio);

      formData.append('Fin', data.Fin);

      if (data.CantidadAsistentes !== '') {
        formData.append('CantidadAsistentes', String(data.CantidadAsistentes));
      }

      data.SalasIds.forEach((salaId) => {
        formData.append('SalasIds', salaId);
      });

      formData.append('RequiereDifusion', String(data.RequiereDifusion));

      formData.append(
        'SolicitarAsistenciaDifusion',
        String(data.SolicitarAsistenciaDifusion)
      );

      if (data.RRule) {
        formData.append('RRule', data.RRule);
      }

      // Imágenes que ya existían y que el usuario decidió conservar.
      imagenesExistentes.forEach((url) => {
        formData.append('UrlImagenes', url);
      });

      // Imágenes nuevas.
      imagenesNuevas.forEach((imagen) => {
        formData.append('imagenes', imagen);
      });

      // Eliminar recursos duplicados, igual que en ReprogramarEvento.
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
        `${API_URL}/api/v1/ActividadEducativa/update-actividad-educativa`,
        {
          method: 'PUT',
          body: formData,
        }
      );

      if (!response.ok) {
        const errorText = await response.text();

        throw new Error(errorText || 'Error al reprogramar la actividad');
      }

      notifications.success('Actividad educativa reprogramada correctamente.');

      navigate(`/actividades-educativas/${id}`);
    } catch (error) {
      console.error('Error reprogramando actividad:', error);

      notifications.error('No se pudo reprogramar la actividad educativa.');
    }
  };

  // =====================================================
  // VALIDACIÓN
  // =====================================================

  const onError = (errors) => {
    console.log('ERROR DE VALIDACIÓN:', errors);
  };

  // =====================================================
  // LOADING
  // =====================================================

  if (loadingActividad) {
    return (
      <Box
        sx={{
          minHeight: '70vh',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
        }}
      >
        <CircularProgress />
      </Box>
    );
  }

  if (!actividad) {
    return (
      <Box sx={{ p: 3 }}>
        <Typography>No se pudo cargar la actividad educativa.</Typography>

        <Button onClick={() => navigate(-1)} sx={{ mt: 2 }}>
          Volver
        </Button>
      </Box>
    );
  }

  // =====================================================
  // RENDER
  // =====================================================

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        justifyContent: 'center',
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
        <Typography variant="h5">Reprogramar actividad educativa</Typography>

        <Typography variant="body2" color="text.secondary">
          Modificá los datos necesarios y seleccioná una nueva programación para
          la actividad.
        </Typography>

        {/* DATOS GENERALES */}

        <TextField
          label="Título de la actividad"
          fullWidth
          margin="normal"
          {...register('Titulo')}
          error={!!errors.Titulo}
          helperText={errors.Titulo?.message}
        />

        <Controller
          name="TipoActividadEducativa"
          control={control}
          render={({ field }) => (
            <FormControl
              fullWidth
              margin="normal"
              error={!!errors.TipoActividadEducativa}
            >
              <FormLabel>Tipo de actividad</FormLabel>

              <Select {...field} value={field.value || ''}>
                <MenuItem value="">
                  <em>Seleccione un tipo</em>
                </MenuItem>

                {tipoActividadEducativa.map((tipo) => (
                  <MenuItem key={tipo.value} value={tipo.value}>
                    {tipo.label}
                  </MenuItem>
                ))}
              </Select>

              <FormHelperText>
                {errors.TipoActividadEducativa?.message}
              </FormHelperText>
            </FormControl>
          )}
        />

        <Controller
          name="ProyectoVinculadaId"
          control={control}
          render={({ field }) => (
            <FormControl
              fullWidth
              margin="normal"
              error={!!errors.ProyectoVinculadaId}
              disabled={loadingProyectos}
            >
              <FormLabel>Proyecto educativo</FormLabel>

              <Select {...field} value={field.value || ''}>
                <MenuItem value="">
                  <em>Seleccione un proyecto</em>
                </MenuItem>

                {proyectosEducativos.map((proyecto) => (
                  <MenuItem
                    key={proyecto.equipoTrabajoResponsable?.[0]?.proyectoId}
                    value={proyecto.equipoTrabajoResponsable?.[0]?.proyectoId}
                  >
                    {proyecto.nombre}
                  </MenuItem>
                ))}
              </Select>

              <FormHelperText>
                {errors.ProyectoVinculadaId?.message}
              </FormHelperText>
            </FormControl>
          )}
        />

        <TextField
          label="Institución vinculada"
          fullWidth
          margin="normal"
          {...register('InstitucionVinculada')}
          error={!!errors.InstitucionVinculada}
          helperText={errors.InstitucionVinculada?.message}
        />

        <TextField
          label="Público objetivo"
          fullWidth
          margin="normal"
          {...register('PublicoObjetivo')}
          error={!!errors.PublicoObjetivo}
          helperText={errors.PublicoObjetivo?.message}
        />

        <TextField
          label="Observaciones"
          fullWidth
          margin="normal"
          multiline
          minRows={2}
          {...register('Observaciones')}
          error={!!errors.Observaciones}
          helperText={errors.Observaciones?.message}
        />

        {/* CANTIDAD DE ASISTENTES */}

        <TextField
          label="Cantidad de asistentes"
          type="number"
          fullWidth
          {...register('CantidadAsistentes')}
          error={!!errors.CantidadAsistentes}
          helperText={errors.CantidadAsistentes?.message}
        />

        {/* SALAS */}

        <Controller
          name="SalasIds"
          control={control}
          render={({ field }) => (
            <FormControl
              component="fieldset"
              fullWidth
              margin="normal"
              error={!!errors.SalasIds}
            >
              <FormLabel component="legend">Salas</FormLabel>

              <FormGroup>
                {loadingSalas ? (
                  <CircularProgress size={24} />
                ) : (
                  salas.map((sala) => (
                    <FormControlLabel
                      key={sala.id}
                      control={
                        <Checkbox
                          checked={field.value?.includes(sala.id) ?? false}
                          onChange={() => handleSalaChange(field, sala.id)}
                        />
                      }
                      label={`${sala.nombre} - Capacidad: ${sala.capacidad}`}
                    />
                  ))
                )}
              </FormGroup>

              <FormHelperText>{errors.SalasIds?.message}</FormHelperText>
            </FormControl>
          )}
        />

        {/* CALENDARIO */}

        <Box sx={{ mt: 3 }}>
          <Typography variant="h6" sx={{ mb: 2 }}>
            Seleccione la nueva programación
          </Typography>

          <ActividadEducativaAvailabilityCalendar
            ref={calendarRef}
            salasIds={salasIds}
            actividadEducativaIdExcluir={id}
            onActivityConfigurationChange={
              handleActEducationConfigurationChange
            }
          />

          {errors.Inicio && (
            <FormHelperText error sx={{ mt: 1 }}>
              {errors.Inicio.message}
            </FormHelperText>
          )}
        </Box>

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
            <strong>Nueva programación</strong>
          </Typography>

          <Typography>
            <strong>Inicio:</strong>{' '}
            {inicio ? inicio.replace('T', ' ') : 'Sin seleccionar'}
          </Typography>

          <Typography sx={{ mt: 1 }}>
            <strong>Fin:</strong>{' '}
            {fin ? fin.replace('T', ' ') : 'Sin seleccionar'}
          </Typography>

          {rrule && (
            <Typography sx={{ mt: 1 }} color="text.secondary">
              Recurrencia configurada
            </Typography>
          )}
        </Box>

        {/* DIFUSIÓN */}

        <Controller
          name="RequiereDifusion"
          control={control}
          render={({ field }) => (
            <FormControl margin="normal">
              <FormLabel>¿Requiere difusión?</FormLabel>

              <RadioGroup
                row
                value={field.value ? 'true' : 'false'}
                onChange={(event) => {
                  field.onChange(event.target.value === 'true');
                }}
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

        {/* IMÁGENES EXISTENTES */}

        {imagenesExistentes.length > 0 && (
          <Box>
            <Typography variant="subtitle1" sx={{ mb: 1 }}>
              Imágenes actuales
            </Typography>

            <Box
              sx={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: 2,
              }}
            >
              {imagenesExistentes.map((url) => (
                <Box
                  key={url}
                  sx={{
                    position: 'relative',
                    width: 120,
                    height: 100,
                  }}
                >
                  <Box
                    component="img"
                    src={obtenerUrlImagen(url)}
                    alt="Imagen de la actividad"
                    sx={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                      borderRadius: 1,
                    }}
                  />

                  <IconButton
                    size="small"
                    color="error"
                    onClick={() => handleEliminarImagenExistente(url)}
                    sx={{
                      position: 'absolute',
                      top: 2,
                      right: 2,
                      bgcolor: 'background.paper',
                    }}
                  >
                    <DeleteOutlineOutlinedIcon fontSize="small" />
                  </IconButton>
                </Box>
              ))}
            </Box>
          </Box>
        )}

        {/* AGREGAR IMÁGENES NUEVAS */}

        <Box>
          <Typography variant="subtitle1" sx={{ mb: 1 }}>
            Agregar imágenes nuevas
          </Typography>

          <ImageUpload imagenes={imagenesNuevas} onChange={setImagenesNuevas} />
        </Box>

        {/* SOLICITAR ASISTENCIA DIFUSIÓN */}

        <Controller
          name="SolicitarAsistenciaDifusion"
          control={control}
          render={({ field }) => (
            <FormControlLabel
              control={
                <Checkbox
                  checked={field.value}
                  onChange={(event) => field.onChange(event.target.checked)}
                />
              }
              label="Solicitar asistencia para la creación del flyer o imagen promocional."
            />
          )}
        />

        {/* RECURSOS */}

        <Typography variant="h6">Recursos</Typography>

        <EventResourceSelector
          recursos={recursosDisponibles}
          value={recursosSeleccionados}
          onChange={setRecursosSeleccionados}
        />

        {/* BOTONES */}

        <Button
          type="submit"
          variant="contained"
          fullWidth
          sx={{ mt: 3 }}
          disabled={isSubmitting || loadingSalas || loadingProyectos}
        >
          {isSubmitting ? (
            <CircularProgress size={24} color="inherit" />
          ) : (
            'Guardar reprogramación'
          )}
        </Button>

        <Button
          variant="outlined"
          fullWidth
          disabled={isSubmitting}
          onClick={() => navigate(`/actividades-educativas/${id}`)}
        >
          Cancelar
        </Button>
      </Box>
    </Box>
  );
}
