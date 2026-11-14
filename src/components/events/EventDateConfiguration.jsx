import React, { useEffect, useState } from 'react';
import dayjs from 'dayjs';
import useNotifications from '../hooks/notification/useNotifications';

import {
  Box,
  Checkbox,
  FormControl,
  FormControlLabel,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  Typography,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Button,
} from '@mui/material';

import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { TimePicker } from '@mui/x-date-pickers/TimePicker';

const EventDateConfiguration = ({
  initialDates,
  onEventConfigurationChange,
  slotsNoDisponibles,
  salasIds,
  consultarDisponibilidad,
}) => {
  const [fechaInicio, setFechaInicio] = useState(null);
  const [horaInicio, setHoraInicio] = useState(null);
  const [horaFin, setHoraFin] = useState(null);
  const [fechaFin, setFechaFin] = useState(null);

  const notifications = useNotifications();

  const [todoElDia, setTodoElDia] = useState(false);
  const [validandoDisponibilidad, setValidandoDisponibilidad] = useState(false);

  // =========================================================
  // SELECT PRINCIPAL DE REPETICIÓN
  // =========================================================

  const [recurrencia, setRecurrencia] = useState('none');

  // =========================================================
  // CONFIGURACIÓN INTERNA DE RECURRENCIA
  // =========================================================

  const [recurrenceConfig, setRecurrenceConfig] = useState({
    tipo: 'daily',
    intervalo: 1,
    diasSemana: [],
    tipoMensual: null,
    finalizacion: 'never',
    fechaFin: null,
    cantidadRepeticiones: null,
  });

  // =========================================================
  // INICIALIZAR FECHAS Y HORAS DESDE FULLCALENDAR
  // =========================================================

  useEffect(() => {
    if (!initialDates) {
      return;
    }

    const nuevaFechaInicio = initialDates.fechaInicio
      ? dayjs(initialDates.fechaInicio)
      : null;

    setFechaInicio(nuevaFechaInicio);
    setFechaFin(nuevaFechaInicio);
    setTodoElDia(false);

    setHoraInicio(
      initialDates.horaInicio
        ? dayjs(`2000-01-01T${initialDates.horaInicio}`)
        : null
    );

    setHoraFin(
      initialDates.horaFin ? dayjs(`2000-01-01T${initialDates.horaFin}`) : null
    );
  }, [initialDates]);

  // =========================================================
  // CALCULAR HORARIO POR DEFECTO
  // =========================================================

  const obtenerHorarioPorDefecto = () => {
    const ahora = dayjs();

    let horaInicio;

    if (ahora.minute() === 0 || ahora.minute() === 30) {
      horaInicio = ahora;
    } else if (ahora.minute() < 30) {
      horaInicio = ahora.minute(30);
    } else {
      horaInicio = ahora.add(1, 'hour').minute(0);
    }

    const horaFin = horaInicio.add(1, 'hour');

    return {
      horaInicio,
      horaFin,
    };
  };

  // =========================================================
  // OPCIONES MENSUALES
  // =========================================================

  const obtenerOpcionesMensuales = () => {
    if (!fechaInicio) {
      return [];
    }

    const diaDelMes = fechaInicio.date();
    const diaSemana = fechaInicio.day();

    const diasSemana = [
      'domingo',
      'lunes',
      'martes',
      'miércoles',
      'jueves',
      'viernes',
      'sábado',
    ];

    const nombreDia = diasSemana[diaSemana];
    const posicion = Math.ceil(diaDelMes / 7);

    const opciones = [
      {
        value: 'dayOfMonth',
        label: `Cada mes el ${diaDelMes}`,
      },
    ];

    if (posicion >= 1 && posicion <= 4) {
      const posiciones = {
        1: 'primer',
        2: 'segundo',
        3: 'tercer',
        4: 'cuarto',
      };

      opciones.push({
        value: 'weekdayPosition',
        label: `Cada mes el ${posiciones[posicion]} ${nombreDia}`,
      });
    }

    const siguienteSemana = fechaInicio.add(7, 'day');

    const esUltimaAparicion = siguienteSemana.month() !== fechaInicio.month();

    if (esUltimaAparicion) {
      opciones.push({
        value: 'lastWeekday',
        label: `Cada mes el último ${nombreDia}`,
      });
    }

    return opciones;
  };

  // =========================================================
  // OPCIONES DEL SELECT PRINCIPAL "REPETICIÓN"
  // =========================================================

  const obtenerOpcionesRepeticion = () => {
    if (!fechaInicio) {
      return [
        {
          value: 'none',
          label: 'No se repite',
        },
      ];
    }

    const opciones = [
      {
        value: 'none',
        label: 'No se repite',
      },
      {
        value: 'daily',
        label: 'Cada día',
      },
    ];

    const nombresDias = {
      0: 'domingo',
      1: 'lunes',
      2: 'martes',
      3: 'miércoles',
      4: 'jueves',
      5: 'viernes',
      6: 'sábado',
    };

    opciones.push({
      value: 'weekly',
      label: `Cada semana el ${nombresDias[fechaInicio.day()]}`,
    });

    opciones.push(
      ...obtenerOpcionesMensuales().map((opcion) => {
        let value;

        switch (opcion.value) {
          case 'dayOfMonth':
            value = 'monthly-day';
            break;

          case 'weekdayPosition':
            value = 'monthly-weekday';
            break;

          case 'lastWeekday':
            value = 'monthly-last-weekday';
            break;

          default:
            value = opcion.value;
        }

        return {
          value,
          label: opcion.label,
        };
      })
    );

    opciones.push({
      value: 'custom',
      label: 'Personalizar',
    });

    return opciones;
  };

  // =========================================================
  // CAMBIO DEL SELECT PRINCIPAL DE REPETICIÓN
  // =========================================================

  const handleRecurrenciaChange = (value) => {
    setRecurrencia(value);

    if (value === 'none') {
      setRecurrenceConfig((prev) => ({
        ...prev,
        tipo: 'daily',
        intervalo: 1,
        diasSemana: [],
        tipoMensual: null,
        finalizacion: 'never',
        fechaFin: null,
        cantidadRepeticiones: null,
      }));

      return;
    }

    if (value === 'daily') {
      setRecurrenceConfig((prev) => ({
        ...prev,
        tipo: 'daily',
        intervalo: 1,
        diasSemana: [],
        tipoMensual: null,
      }));

      return;
    }

    if (value === 'weekly') {
      const diasSemana = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'];

      setRecurrenceConfig((prev) => ({
        ...prev,
        tipo: 'weekly',
        intervalo: 1,
        diasSemana: [diasSemana[fechaInicio.day()]],
        tipoMensual: null,
      }));

      return;
    }

    if (value === 'monthly-day') {
      setRecurrenceConfig((prev) => ({
        ...prev,
        tipo: 'monthly',
        intervalo: 1,
        diasSemana: [],
        tipoMensual: 'dayOfMonth',
      }));

      return;
    }

    if (value === 'monthly-weekday') {
      setRecurrenceConfig((prev) => ({
        ...prev,
        tipo: 'monthly',
        intervalo: 1,
        diasSemana: [],
        tipoMensual: 'weekdayPosition',
      }));

      return;
    }

    if (value === 'monthly-last-weekday') {
      setRecurrenceConfig((prev) => ({
        ...prev,
        tipo: 'monthly',
        intervalo: 1,
        diasSemana: [],
        tipoMensual: 'lastWeekday',
      }));

      return;
    }

    if (value === 'custom') {
      setRecurrenceConfig((prev) => ({
        ...prev,
        tipo: 'daily',
        intervalo: 1,
        diasSemana: [],
        tipoMensual: null,
      }));
    }
  };

  // =========================================================
  // CONSTRUIR RRULE
  // =========================================================

  const construirRRule = () => {
    if (!fechaInicio || recurrencia === 'none') {
      return '';
    }

    if (recurrencia === 'daily') {
      return 'FREQ=DAILY';
    }

    if (recurrencia === 'weekly') {
      const dia = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'][fechaInicio.day()];

      return `FREQ=WEEKLY;BYDAY=${dia}`;
    }

    if (recurrencia === 'monthly-day') {
      return `FREQ=MONTHLY;BYMONTHDAY=${fechaInicio.date()}`;
    }

    if (recurrencia === 'monthly-weekday') {
      const dia = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'][fechaInicio.day()];
      const posicion = Math.ceil(fechaInicio.date() / 7);

      return `FREQ=MONTHLY;BYDAY=${posicion}${dia}`;
    }

    if (recurrencia === 'monthly-last-weekday') {
      const dia = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'][fechaInicio.day()];

      return `FREQ=MONTHLY;BYDAY=-1${dia}`;
    }

    if (recurrencia === 'custom') {
      const partes = [];

      switch (recurrenceConfig.tipo) {
        case 'daily':
          partes.push('FREQ=DAILY');
          break;

        case 'weekly':
          partes.push('FREQ=WEEKLY');
          break;

        case 'monthly':
          partes.push('FREQ=MONTHLY');
          break;

        default:
          return '';
      }

      if (recurrenceConfig.intervalo > 1) {
        partes.push(`INTERVAL=${recurrenceConfig.intervalo}`);
      }

      if (recurrenceConfig.tipo === 'weekly') {
        const dias = recurrenceConfig.diasSemana;

        if (dias.length > 0) {
          partes.push(`BYDAY=${dias.join(',')}`);
        }
      }

      if (recurrenceConfig.tipo === 'monthly') {
        if (recurrenceConfig.tipoMensual === 'dayOfMonth') {
          partes.push(`BYMONTHDAY=${fechaInicio.date()}`);
        }

        if (recurrenceConfig.tipoMensual === 'weekdayPosition') {
          const diasSemana = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'];
          const codigoDia = diasSemana[fechaInicio.day()];
          const posicion = Math.ceil(fechaInicio.date() / 7);

          partes.push(`BYDAY=${posicion}${codigoDia}`);
        }

        if (recurrenceConfig.tipoMensual === 'lastWeekday') {
          const diasSemana = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'];
          const codigoDia = diasSemana[fechaInicio.day()];

          partes.push(`BYDAY=-1${codigoDia}`);
        }
      }

      if (
        recurrenceConfig.finalizacion === 'date' &&
        recurrenceConfig.fechaFin
      ) {
        partes.push(`UNTIL=${recurrenceConfig.fechaFin.format('YYYYMMDD')}`);
      }

      if (
        recurrenceConfig.finalizacion === 'count' &&
        recurrenceConfig.cantidadRepeticiones
      ) {
        partes.push(`COUNT=${recurrenceConfig.cantidadRepeticiones}`);
      }

      return partes.join(';');
    }

    return '';
  };

  // =========================================================
  // BUSCAR UN SLOT EXACTO DE 30 MINUTOS
  // =========================================================

  const buscarSlot = (slots, inicio, fin) => {
    return slots.find(
      (slot) => dayjs(slot.inicio).isSame(inicio) && dayjs(slot.fin).isSame(fin)
    );
  };

  // =========================================================
  // VALIDAR DISPONIBILIDAD
  // =========================================================

  const validarDisponibilidad = async () => {
    if (!fechaInicio || !horaInicio || !horaFin) {
      notifications.error(
        'Las fechas y horarios seleccionados no son válidos.'
      );

      return false;
    }

    if (!todoElDia && !fechaFin) {
      notifications.error('Debés seleccionar una fecha de inicio válida.');

      return false;
    }

    const fechaFinal = todoElDia ? fechaFin : fechaInicio;

    if (!fechaFinal || fechaFinal.isBefore(fechaInicio, 'day')) {
      notifications.error(
        'La fecha de finalización no puede ser anterior a la fecha de inicio.'
      );

      return false;
    }

    const inicioSeleccionado = dayjs(
      `${fechaInicio.format('YYYY-MM-DD')}T${horaInicio.format('HH:mm')}`
    );

    const finSeleccionado = dayjs(
      `${fechaFinal.format('YYYY-MM-DD')}T${horaFin.format('HH:mm')}`
    );

    if (!todoElDia && !finSeleccionado.isAfter(inicioSeleccionado)) {
      notifications.error(
        'La fecha y hora de finalización debe ser posterior a la de inicio.',
        {
          autoHideDuration: 5000,
        }
      );

      return false;
    }

    if (!salasIds || salasIds.length === 0) {
      notifications.error(
        'Seleccioná al menos una sala para consultar disponibilidad.'
      );

      return false;
    }

    if (typeof consultarDisponibilidad !== 'function') {
      notifications.error('No se pudo consultar la disponibilidad.');

      return false;
    }

    try {
      setValidandoDisponibilidad(true);

      const fechaDesde = fechaInicio.format('YYYY-MM-DD');

      // La fecha hasta se envía como límite exclusivo.
      // Por eso sumamos un día para incluir la fecha final completa.
      const fechaHasta = fechaFinal.add(1, 'day').format('YYYY-MM-DD');

      const slots = await consultarDisponibilidad(fechaDesde, fechaHasta);

      if (!Array.isArray(slots) || slots.length === 0) {
        notifications.error(
          'No hay información de disponibilidad para las fechas seleccionadas.'
        );

        return false;
      }

      let conflicto = null;

      // ---------------------------------------------------------
      // TODO EL DÍA
      // Comprueba todas las franjas operativas de cada día hábil.
      // ---------------------------------------------------------

      if (todoElDia) {
        let fecha = fechaInicio.startOf('day');
        const ultimaFecha = fechaFinal.startOf('day');

        while (
          fecha.isBefore(ultimaFecha) ||
          fecha.isSame(ultimaFecha, 'day')
        ) {
          // El calendario no trabaja sábados ni domingos.
          if (fecha.day() !== 0 && fecha.day() !== 6) {
            for (let hora = 8; hora < 21; hora++) {
              for (const minuto of [0, 30]) {
                const inicioSlot = fecha.hour(hora).minute(minuto).second(0);

                const finSlot = inicioSlot.add(30, 'minute');

                const slot = buscarSlot(slots, inicioSlot, finSlot);

                if (!slot || slot.disponible !== true) {
                  conflicto = {
                    inicio: inicioSlot,
                    fin: finSlot,
                    mensaje:
                      slot?.mensaje ||
                      'La franja no está disponible o no tiene información.',
                  };

                  break;
                }
              }

              if (conflicto) {
                break;
              }
            }
          }

          if (conflicto) {
            break;
          }

          fecha = fecha.add(1, 'day');
        }
      } else {
        // -------------------------------------------------------
        // HORARIO NORMAL
        // Comprueba cada slot de 30 minutos del intervalo.
        // -------------------------------------------------------

        if (
          inicioSeleccionado.minute() % 30 !== 0 ||
          finSeleccionado.minute() % 30 !== 0
        ) {
          notifications.error(
            'Los horarios deben comenzar y finalizar en intervalos de 30 minutos.'
          );

          return false;
        }

        let cursor = inicioSeleccionado;

        while (cursor.isBefore(finSeleccionado)) {
          const siguiente = cursor.add(30, 'minute');

          const slot = buscarSlot(slots, cursor, siguiente);

          if (!slot || slot.disponible !== true) {
            conflicto = {
              inicio: cursor,
              fin: siguiente,
              mensaje:
                slot?.mensaje ||
                'La franja no está disponible o no tiene información.',
            };

            break;
          }

          cursor = siguiente;
        }
      }

      if (conflicto) {
        notifications.error(
          `El período seleccionado no está disponible. ` +
            `Conflicto el ${conflicto.inicio.format('DD/MM/YYYY')}, ` +
            `de ${conflicto.inicio.format('HH:mm')} a ${conflicto.fin.format(
              'HH:mm'
            )}. ${conflicto.mensaje}`,
          {
            autoHideDuration: 7000,
          }
        );

        return false;
      }

      return true;
    } catch (error) {
      console.error('Error al validar disponibilidad:', error);

      notifications.error(
        'No se pudo consultar la disponibilidad. Intentá nuevamente.'
      );

      return false;
    } finally {
      setValidandoDisponibilidad(false);
    }
  };

  // =========================================================
  // GUARDAR CONFIGURACIÓN
  // =========================================================

  const guardarConfiguracion = async () => {
    const disponible = await validarDisponibilidad();

    if (!disponible) {
      return;
    }

    const configuracion = {
      fechaInicio: fechaInicio ? fechaInicio.format('YYYY-MM-DD') : null,

      horaInicio: horaInicio ? horaInicio.format('HH:mm') : null,

      horaFin: horaFin ? horaFin.format('HH:mm') : null,

      fechaFin: fechaFin ? fechaFin.format('YYYY-MM-DD') : null,

      recurrencia: construirRRule(),
    };

    console.log('Configuración enviada al padre:', configuracion);

    onEventConfigurationChange(configuracion);
  };

  // =========================================================
  // RENDER
  // =========================================================

  return (
    <Box sx={{ pt: 2 }}>
      {/* =====================================================
          FECHAS Y HORARIOS
      ===================================================== */}

      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={2}
        sx={{
          width: '100%',
          alignItems: {
            xs: 'stretch',
            sm: 'center',
          },
        }}
      >
        {/* FECHA INICIO */}

        <DatePicker
          label="Fecha de inicio"
          format="DD/MM/YYYY"
          value={fechaInicio}
          onChange={(newValue) => {
            setFechaInicio(newValue);

            if (!todoElDia) {
              setFechaFin(newValue);
            } else if (
              fechaFin &&
              newValue &&
              fechaFin.isBefore(newValue, 'day')
            ) {
              setFechaFin(newValue);
            }
          }}
          sx={{
            width: {
              xs: '100%',
              sm: 212,
            },
          }}
          slotProps={{
            textField: {
              fullWidth: true,
            },
          }}
        />

        {/* HORA INICIO */}

        {!todoElDia && (
          <TimePicker
            value={horaInicio}
            onChange={(newValue) => {
              setHoraInicio(newValue);
            }}
            ampm={false}
            format="HH:mm"
            slots={{
              openPickerIcon: () => null,
            }}
            slotProps={{
              field: {
                sx: {
                  width: '120px',
                },
              },
              textField: {
                placeholder: 'HH:mm',
              },
            }}
          />
        )}

        {/* HORA FIN */}

        {!todoElDia && (
          <TimePicker
            value={horaFin}
            onChange={(newValue) => {
              setHoraFin(newValue);
            }}
            ampm={false}
            format="HH:mm"
            slots={{
              openPickerIcon: () => null,
            }}
            slotProps={{
              field: {
                sx: {
                  width: '120px',
                },
              },
              textField: {
                placeholder: 'HH:mm',
              },
            }}
          />
        )}

        {/* FECHA FIN: SOLAMENTE TODO EL DÍA */}

        {todoElDia && (
          <DatePicker
            label="Fecha de fin"
            format="DD/MM/YYYY"
            value={fechaFin}
            minDate={fechaInicio ?? undefined}
            onChange={(newValue) => {
              setFechaFin(newValue);
            }}
            sx={{
              width: {
                xs: '100%',
                sm: 212,
              },
            }}
            slotProps={{
              textField: {
                fullWidth: true,
              },
            }}
          />
        )}
      </Stack>

      {/* =====================================================
          TODO EL DÍA
      ===================================================== */}

      <Box sx={{ mt: 2 }}>
        <FormControlLabel
          control={
            <Checkbox
              checked={todoElDia}
              onChange={(event) => {
                const checked = event.target.checked;

                setTodoElDia(checked);
                setFechaFin(fechaInicio);

                if (checked) {
                  setHoraInicio(dayjs('2000-01-01T00:00'));
                  setHoraFin(dayjs('2000-01-01T23:59'));
                } else {
                  const { horaInicio, horaFin } = obtenerHorarioPorDefecto();

                  setHoraInicio(horaInicio);
                  setHoraFin(horaFin);
                }
              }}
            />
          }
          label="Todo el día"
        />
      </Box>

      {/* =====================================================
          SELECT PRINCIPAL: REPETICIÓN
      ===================================================== */}

      <FormControl fullWidth sx={{ mt: 1 }}>
        <InputLabel id="recurrencia-label">Repetición</InputLabel>

        <Select
          labelId="recurrencia-label"
          value={recurrencia}
          label="Repetición"
          onChange={(event) => {
            handleRecurrenciaChange(event.target.value);
          }}
        >
          {obtenerOpcionesRepeticion().map((opcion) => (
            <MenuItem key={opcion.value} value={opcion.value}>
              {opcion.label}
            </MenuItem>
          ))}
        </Select>
      </FormControl>

      {/* =====================================================
          CONFIGURACIÓN PERSONALIZADA DE RECURRENCIA
      ===================================================== */}

      {recurrencia === 'custom' && (
        <>
          {/* INTERVALO + TIPO */}

          <Stack
            direction="row"
            spacing={1}
            sx={{
              alignItems: 'center',
              mt: 2,
            }}
          >
            <Typography>Repetir cada</Typography>

            <TextField
              type="number"
              value={recurrenceConfig.intervalo}
              onChange={(e) => {
                const valor = Number(e.target.value);

                setRecurrenceConfig((prev) => ({
                  ...prev,
                  intervalo: Math.max(1, valor),
                }));
              }}
              slotProps={{
                htmlInput: {
                  min: 1,
                  step: 1,
                },
              }}
              sx={{
                width: 90,
              }}
            />

            <FormControl
              sx={{
                minWidth: 120,
              }}
            >
              <Select
                value={recurrenceConfig.tipo}
                onChange={(e) => {
                  setRecurrenceConfig((prev) => ({
                    ...prev,
                    tipo: e.target.value,
                    diasSemana: [],
                    tipoMensual: null,
                  }));
                }}
              >
                <MenuItem value="daily">Día</MenuItem>
                <MenuItem value="weekly">Semana</MenuItem>
                <MenuItem value="monthly">Mes</MenuItem>
              </Select>
            </FormControl>
          </Stack>

          {/* CONFIGURACIÓN SEMANAL */}

          {recurrenceConfig.tipo === 'weekly' && (
            <Box sx={{ mt: 2 }}>
              <ToggleButtonGroup
                value={recurrenceConfig.diasSemana}
                onChange={(event, nuevosDias) => {
                  setRecurrenceConfig((prev) => ({
                    ...prev,
                    diasSemana: nuevosDias,
                  }));
                }}
                aria-label="Días de la semana"
              >
                <ToggleButton value="MO">L</ToggleButton>
                <ToggleButton value="TU">M</ToggleButton>
                <ToggleButton value="WE">X</ToggleButton>
                <ToggleButton value="TH">J</ToggleButton>
                <ToggleButton value="FR">V</ToggleButton>
                <ToggleButton value="SA">S</ToggleButton>
                <ToggleButton value="SU">D</ToggleButton>
              </ToggleButtonGroup>
            </Box>
          )}

          {/* CONFIGURACIÓN MENSUAL */}

          {recurrenceConfig.tipo === 'monthly' && (
            <Box sx={{ mt: 2 }}>
              <FormControl fullWidth>
                <InputLabel id="tipo-mensual-label">
                  Repetición mensual
                </InputLabel>

                <Select
                  labelId="tipo-mensual-label"
                  value={recurrenceConfig.tipoMensual ?? ''}
                  label="Repetición mensual"
                  onChange={(event) => {
                    setRecurrenceConfig((prev) => ({
                      ...prev,
                      tipoMensual: event.target.value,
                    }));
                  }}
                >
                  {obtenerOpcionesMensuales().map((opcion) => (
                    <MenuItem key={opcion.value} value={opcion.value}>
                      {opcion.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Box>
          )}

          {/* FINALIZACIÓN */}

          <Box sx={{ mt: 2 }}>
            <Typography variant="subtitle2" sx={{ mb: 1 }}>
              Termina
            </Typography>

            <Stack spacing={1}>
              {/* NUNCA */}

              <FormControlLabel
                control={
                  <Checkbox
                    checked={recurrenceConfig.finalizacion === 'never'}
                    onChange={() => {
                      setRecurrenceConfig((prev) => ({
                        ...prev,
                        finalizacion: 'never',
                        fechaFin: null,
                        cantidadRepeticiones: null,
                      }));
                    }}
                  />
                }
                label="Nunca"
              />

              {/* FECHA */}

              <Stack
                direction="row"
                sx={{
                  alignItems: 'center',
                }}
              >
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={recurrenceConfig.finalizacion === 'date'}
                      onChange={() => {
                        setRecurrenceConfig((prev) => ({
                          ...prev,
                          finalizacion: 'date',
                          cantidadRepeticiones: null,
                        }));
                      }}
                    />
                  }
                  label="El"
                />

                <DatePicker
                  format="DD/MM/YYYY"
                  value={recurrenceConfig.fechaFin}
                  onChange={(newValue) => {
                    setRecurrenceConfig((prev) => ({
                      ...prev,
                      fechaFin: newValue,
                    }));
                  }}
                  disabled={recurrenceConfig.finalizacion !== 'date'}
                  slotProps={{
                    textField: {
                      size: 'small',
                    },
                  }}
                />
              </Stack>

              {/* CANTIDAD DE REPETICIONES */}

              <Stack
                direction="row"
                sx={{
                  alignItems: 'center',
                }}
              >
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={recurrenceConfig.finalizacion === 'count'}
                      onChange={() => {
                        setRecurrenceConfig((prev) => ({
                          ...prev,
                          finalizacion: 'count',
                          fechaFin: null,
                        }));
                      }}
                    />
                  }
                  label="Después de"
                />

                <TextField
                  type="number"
                  value={recurrenceConfig.cantidadRepeticiones ?? ''}
                  onChange={(event) => {
                    const valor = event.target.value;

                    setRecurrenceConfig((prev) => ({
                      ...prev,
                      cantidadRepeticiones: valor === '' ? null : Number(valor),
                    }));
                  }}
                  disabled={recurrenceConfig.finalizacion !== 'count'}
                  size="small"
                  slotProps={{
                    htmlInput: {
                      min: 1,
                      step: 1,
                    },
                  }}
                  sx={{
                    width: 100,
                  }}
                />

                <Typography sx={{ ml: 1 }}>repeticiones</Typography>
              </Stack>
            </Stack>
          </Box>
        </>
      )}

      {/* =====================================================
          GUARDAR
      ===================================================== */}

      <Box
        sx={{
          mt: 3,
          display: 'flex',
          justifyContent: 'flex-end',
        }}
      >
        <Button
          variant="contained"
          onClick={guardarConfiguracion}
          disabled={validandoDisponibilidad}
        >
          {validandoDisponibilidad ? 'Validando...' : 'Guardar'}
        </Button>
      </Box>
    </Box>
  );
};

export default EventDateConfiguration;
