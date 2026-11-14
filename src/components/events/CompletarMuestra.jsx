import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';

import {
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
  Divider,
} from '@mui/material';

import { Controller, useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import dayjs from 'dayjs';

import { authService } from '../../lib/auth';
import { API_URL } from '../../services/api';
import ImageUpload from '../ImageUpload';
import useNotifications from '../../components/hooks/notification/useNotifications';

const schema = z.object({
  muestraId: z.string().min(1),
  nombreResponsable: z.string(),
  telefonoResponsable: z.string(),
  emailResponsable: z.string(),
  tituloPropuesta: z.string(),
  publico: z.string().trim().min(1, 'Ingresá el público destinatario'),
  descripcionMuestra: z.string().trim().min(1, 'Ingresá la descripción'),
  fundamentacionMuestra: z.string().trim().min(1, 'Ingresá la fundamentación'),
  institucion: z.string(),
  emailInstitucion: z
    .string()
    .refine(
      (valor) => !valor.trim() || z.string().email().safeParse(valor).success,
      'Ingresá un correo electrónico válido'
    ),
  requiereDifusion: z.boolean(),
  solicitarAsistenciaDifusion: z.boolean(),
  horario: z.object({
    inicio: z.string(),
    fin: z.string(),
  }),
  logisticaMuestraTemporal: z.object({
    fechaMontaje: z.string(),
    fechaMontajeHasta: z.string(),
    fechaDesmontaje: z.string(),
    fechaDesmontajeHasta: z.string(),
  }),
  salasIds: z.array(z.string()),
  urlImagenes: z.array(z.string()),
  imagenes: z.array(z.instanceof(File)),
});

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
    fechaMontajeHasta: '',
    fechaDesmontaje: '',
    fechaDesmontajeHasta: '',
  },
  salasIds: [],
  urlImagenes: [],
  imagenes: [],
};

const formatearFecha = (fecha) => {
  if (!fecha) return 'No especificada';

  const fechaFormateada = dayjs(fecha);

  if (!fechaFormateada.isValid()) return 'No especificada';

  return fechaFormateada.format('DD/MM/YYYY HH:mm');
};

export default function CompletarMuestraTemporal() {
  const { id } = useParams();

  const { success, error: notificarError } = useNotifications();

  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [errorCarga, setErrorCarga] = useState(false);
  const [exito, setExito] = useState(false);
  const [salas, setSalas] = useState([]);

  const {
    register,
    control,
    handleSubmit,
    reset,
    watch,
    setValue,
    trigger,
    formState: { errors, isValid },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: valoresIniciales,
    mode: 'onChange',
  });

  const muestra = watch();

  useEffect(() => {
    const obtenerMuestra = async () => {
      try {
        setCargando(true);
        setErrorCarga(false);

        const response = await authService.authenticatedFetch(
          `${API_URL}/api/v1/Eventos/get-muestra-by?id=${encodeURIComponent(id)}`
        );

        const resultado = await response.json();

        if (!response.ok || !resultado.success) {
          throw new Error(resultado.message || 'No se pudo cargar la muestra.');
        }

        const data = resultado.data;

        setSalas(data.salaDtos ?? []);

        reset({
          muestraId: data.muestraId ?? '',
          nombreResponsable: data.nombreApellidoResponsable ?? '',
          telefonoResponsable: data.telefonoResponsable?.valor ?? '',
          emailResponsable: data.emailResponsable?.valor ?? '',
          tituloPropuesta: data.tituloPropuesta ?? '',
          publico: data.publico ?? '',
          descripcionMuestra: data.descripcionMuestra ?? '',
          fundamentacionMuestra: data.fundamentacionMuestra ?? '',
          institucion: data.institucion ?? '',
          emailInstitucion: data.emailInstitucion?.valor ?? '',
          requiereDifusion: data.requiereDifusion ?? false,
          solicitarAsistenciaDifusion: data.solicitaFlyer ?? false,
          horario: {
            inicio: data.horario?.inicio ?? '',
            fin: data.horario?.fin ?? '',
          },
          logisticaMuestraTemporal: {
            fechaMontaje: data.logisticaMuestraTemporal?.fechaMontaje ?? '',
            fechaMontajeHasta:
              data.logisticaMuestraTemporal?.fechaMontajeHasta ?? '',
            fechaDesmontaje:
              data.logisticaMuestraTemporal?.fechaDesmontaje ?? '',
            fechaDesmontajeHasta:
              data.logisticaMuestraTemporal?.fechaDesmontajeHasta ?? '',
          },
          salasIds: data.salaDtos?.map((sala) => sala.id) ?? [],
          urlImagenes: data.urlImagenes ?? [],
          imagenes: [],
        });

        await trigger();
      } catch (err) {
        setErrorCarga(true);
        notificarError(err.message || 'Ocurrió un error al cargar la muestra.');
      } finally {
        setCargando(false);
      }
    };

    if (id) {
      obtenerMuestra();
    }
  }, [id, reset, trigger, notificarError]);

  const onSubmit = async (data) => {
    try {
      setGuardando(true);

      const formData = new FormData();

      formData.append('MuestraId', data.muestraId);

      formData.append('NombreResponsable', data.nombreResponsable);
      formData.append('TelefonoResponsable', data.telefonoResponsable);
      formData.append('EmailResponsable', data.emailResponsable);
      formData.append('TituloPropuesta', data.tituloPropuesta);

      formData.append('Publico', data.publico);
      formData.append('DescripcionMuestra', data.descripcionMuestra);
      formData.append('FundamentacionMuestra', data.fundamentacionMuestra);

      formData.append('RequiereDifusion', String(data.requiereDifusion));

      formData.append(
        'SolicitarAsistenciaDifusion',
        String(data.solicitarAsistenciaDifusion)
      );

      if (data.institucion.trim()) {
        formData.append('Institucion', data.institucion.trim());
      }

      if (data.emailInstitucion.trim()) {
        formData.append('EmailInstitucion', data.emailInstitucion.trim());
      }

      formData.append(
        'LogisticaMuestraTemporal.FechaMontaje',
        data.logisticaMuestraTemporal.fechaMontaje
      );

      formData.append(
        'LogisticaMuestraTemporal.FechaMontajeHasta',
        data.logisticaMuestraTemporal.fechaMontajeHasta
      );

      formData.append(
        'LogisticaMuestraTemporal.FechaDesmontaje',
        data.logisticaMuestraTemporal.fechaDesmontaje
      );

      formData.append(
        'LogisticaMuestraTemporal.FechaDesmontajeHasta',
        data.logisticaMuestraTemporal.fechaDesmontajeHasta
      );

      data.salasIds.forEach((salaId) => {
        formData.append('SalasIds', salaId);
      });

      data.urlImagenes.forEach((url) => {
        formData.append('UrlImagenes', url);
      });

      data.imagenes.forEach((imagen) => {
        formData.append('imagenes', imagen);
      });

      const response = await authService.authenticatedFetch(
        `${API_URL}/api/v1/Eventos/completar-propuesta-muestra`,
        {
          method: 'PUT',
          body: formData,
        }
      );

      const resultado = await response.json();

      if (!response.ok || resultado.success === false) {
        throw new Error(
          resultado.message || 'No se pudo completar la muestra.'
        );
      }

      reset(valoresIniciales);
      setSalas([]);
      setExito(true);

      success('La información de la muestra se envió correctamente.');
    } catch (err) {
      notificarError(err.message || 'Ocurrió un error al guardar la muestra.');
    } finally {
      setGuardando(false);
    }
  };

  if (cargando) {
    return (
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: '60vh',
        }}
      >
        <CircularProgress />
      </Box>
    );
  }

  if (errorCarga) {
    return (
      <Box sx={{ maxWidth: 700, mx: 'auto', mt: 4 }}>
        <Typography color="text.secondary" textAlign="center">
          No se pudo cargar la información de la muestra.
        </Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ maxWidth: 1000, mx: 'auto', p: 2 }}>
      <Card>
        <CardContent>
          <Stack spacing={3}>
            <Box>
              <Typography variant="h5" fontWeight="bold">
                Registro de Evento y Actividades Externas - Muestra y
                Exhibiciones Temporales
              </Typography>

              <Typography color="text.secondary" sx={{ mt: 1 }}>
                Completá la información solicitada para avanzar con la
                organización de la muestra.
              </Typography>
            </Box>

            <Divider />

            <Typography variant="h6">Datos de la propuesta</Typography>

            <Typography variant="body2" color="text.secondary">
              Los siguientes datos corresponden a lo acordado previamente con la
              Dirección del Museo para la realización de la muestra.
            </Typography>

            <Typography variant="body2" color="text.secondary">
              En caso de que haya algún error en estos datos, por favor
              contactate con la Dirección del Museo para que puedan corregirlo
              antes de enviar la información.
            </Typography>

            <TextField
              label="Título de la muestra"
              fullWidth
              value={muestra.tituloPropuesta}
              disabled
            />

            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
              <TextField
                label="Nombre del responsable"
                fullWidth
                value={muestra.nombreResponsable}
                disabled
              />

              <TextField
                label="Teléfono"
                fullWidth
                value={muestra.telefonoResponsable}
                disabled
              />
            </Stack>

            <TextField
              label="Correo electrónico"
              fullWidth
              value={muestra.emailResponsable}
              disabled
            />

            <Divider />

            <Typography variant="h6">Período de exposición</Typography>

            <Typography variant="body2" color="text.secondary">
              Estas son las fechas y horarios previstos para la exposición de la
              muestra.
            </Typography>

            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
              <TextField
                label="Inicio"
                fullWidth
                value={formatearFecha(muestra.horario?.inicio)}
                disabled
              />

              <TextField
                label="Finalización"
                fullWidth
                value={formatearFecha(muestra.horario?.fin)}
                disabled
              />
            </Stack>

            <Divider />

            <Typography variant="h6">
              Logística de montaje y desmontaje
            </Typography>

            <Typography variant="body2" color="text.secondary">
              Estos son los períodos acordados para realizar las tareas de
              montaje y desmontaje de la muestra. Los horarios se muestran en
              formato de 24 horas.
            </Typography>

            <Stack spacing={2}>
              <Typography fontWeight="medium">Montaje</Typography>

              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                <TextField
                  label="Inicio"
                  fullWidth
                  value={formatearFecha(
                    muestra.logisticaMuestraTemporal?.fechaMontaje
                  )}
                  disabled
                />

                <TextField
                  label="Finalización"
                  fullWidth
                  value={formatearFecha(
                    muestra.logisticaMuestraTemporal?.fechaMontajeHasta
                  )}
                  disabled
                />
              </Stack>

              <Typography fontWeight="medium" sx={{ mt: 1 }}>
                Desmontaje
              </Typography>

              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                <TextField
                  label="Inicio"
                  fullWidth
                  value={formatearFecha(
                    muestra.logisticaMuestraTemporal?.fechaDesmontaje
                  )}
                  disabled
                />

                <TextField
                  label="Finalización"
                  fullWidth
                  value={formatearFecha(
                    muestra.logisticaMuestraTemporal?.fechaDesmontajeHasta
                  )}
                  disabled
                />
              </Stack>
            </Stack>

            <Divider />

            <Typography variant="h6">Salas asignadas</Typography>

            <Stack spacing={1}>
              {salas.length > 0 ? (
                salas.map((sala) => (
                  <TextField
                    key={sala.id}
                    value={sala.nombre}
                    fullWidth
                    disabled
                  />
                ))
              ) : (
                <Typography color="text.secondary">
                  No hay salas asignadas.
                </Typography>
              )}
            </Stack>

            <Divider />

            <Typography variant="h6">Información de la muestra</Typography>

            <TextField
              label="Público destinatario"
              fullWidth
              multiline
              minRows={2}
              {...register('publico')}
              error={!!errors.publico}
              helperText={errors.publico?.message}
              disabled={exito}
            />

            <TextField
              label="Descripción de la muestra"
              fullWidth
              multiline
              minRows={4}
              {...register('descripcionMuestra')}
              error={!!errors.descripcionMuestra}
              helperText={errors.descripcionMuestra?.message}
              disabled={exito}
            />

            <TextField
              label="Fundamentación de la muestra"
              fullWidth
              multiline
              minRows={4}
              {...register('fundamentacionMuestra')}
              error={!!errors.fundamentacionMuestra}
              helperText={errors.fundamentacionMuestra?.message}
              disabled={exito}
            />

            <Divider />

            <Typography variant="h6">Institución</Typography>

            <TextField
              label="Nombre de la institución"
              fullWidth
              {...register('institucion')}
              disabled={exito}
            />

            <TextField
              label="Correo electrónico de la institución"
              fullWidth
              type="email"
              {...register('emailInstitucion')}
              error={!!errors.emailInstitucion}
              helperText={errors.emailInstitucion?.message}
              disabled={exito}
            />

            <Typography variant="h6">Difusión</Typography>

            <Controller
              name="requiereDifusion"
              control={control}
              render={({ field }) => (
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={field.value}
                      onChange={(e) => field.onChange(e.target.checked)}
                      disabled={exito}
                    />
                  }
                  label="La muestra requiere difusión"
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
                      onChange={(e) => field.onChange(e.target.checked)}
                      disabled={exito}
                    />
                  }
                  label="Solicitar asistencia del área de difusión para elaborar un flyer"
                />
              )}
            />

            <Divider />

            <Typography variant="h6">Imágenes de la muestra</Typography>

            {!exito && (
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
                    imagenesExistentes={muestra.urlImagenes || []}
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
            )}

            <Button
              type="button"
              variant="contained"
              size="large"
              fullWidth
              disabled={!isValid || guardando || exito}
              onClick={handleSubmit(onSubmit)}
            >
              {guardando ? (
                <CircularProgress size={24} color="inherit" />
              ) : exito ? (
                'Información enviada'
              ) : (
                'Enviar'
              )}
            </Button>
          </Stack>
        </CardContent>
      </Card>
    </Box>
  );
}
