import { useEffect, useState } from 'react';
import dayjs from 'dayjs';

import {
  Box,
  Button,
  Checkbox,
  FormControl,
  FormControlLabel,
  FormHelperText,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from '@mui/material';

import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { TimePicker } from '@mui/x-date-pickers/TimePicker';

const diasSemana = [
  { value: 'MO', label: 'Lun' },
  { value: 'TU', label: 'Mar' },
  { value: 'WE', label: 'Mié' },
  { value: 'TH', label: 'Jue' },
  { value: 'FR', label: 'Vie' },
  { value: 'SA', label: 'Sáb' },
  { value: 'SU', label: 'Dom' },
];

const codigosDias = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'];

const ActividadEducativaDateConfiguration = ({
  initialDates,
  onActivityConfigurationChange,
  slotsNoDisponibles = [],
  salasIds = [],
  onClose,
  consultarDisponibilidad,
}) => {
  const [fechaInicio, setFechaInicio] = useState(null);
  const [fechaFin, setFechaFin] = useState(null);
  const [horaInicio, setHoraInicio] = useState(null);
  const [horaFin, setHoraFin] = useState(null);

  const [todoElDia, setTodoElDia] = useState(false);
  const [recurrencia, setRecurrencia] = useState('none');
  const [validandoDisponibilidad, setValidandoDisponibilidad] = useState(false);
  const [error, setError] = useState('');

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
  // HORARIO POR DEFECTO
  // =========================================================

  const obtenerHorarioPorDefecto = () => {
    const ahora = dayjs();

    let inicio;

    if (ahora.minute() === 0 || ahora.minute() === 30) {
      inicio = ahora;
    } else if (ahora.minute() < 30) {
      inicio = ahora.minute(30);
    } else {
      inicio = ahora.add(1, 'hour').minute(0);
    }

    return {
      horaInicio: inicio,
      horaFin: inicio.add(1, 'hour'),
    };
  };

  // =========================================================
  // INICIALIZAR FECHAS
  // =========================================================

  useEffect(() => {
    if (!initialDates) return;

    const nuevaFechaInicio = initialDates.fechaInicio
      ? dayjs(initialDates.fechaInicio)
      : null;

    const nuevaFechaFin = initialDates.fechaFin
      ? dayjs(initialDates.fechaFin)
      : nuevaFechaInicio;

    let nuevaHoraInicio = null;
    let nuevaHoraFin = null;

    if (initialDates.horaInicio && initialDates.horaFin) {
      nuevaHoraInicio = dayjs(`2000-01-01T${initialDates.horaInicio}`);
      nuevaHoraFin = dayjs(`2000-01-01T${initialDates.horaFin}`);
    } else if (nuevaFechaInicio) {
      const horario = obtenerHorarioPorDefecto();
      nuevaHoraInicio = horario.horaInicio;
      nuevaHoraFin = horario.horaFin;
    }

    setFechaInicio(nuevaFechaInicio);
    setFechaFin(nuevaFechaFin);
    setHoraInicio(nuevaHoraInicio);
    setHoraFin(nuevaHoraFin);
    setError('');
  }, [initialDates]);

  // =========================================================
  // OPCIONES DE REPETICIÓN MENSUAL
  // =========================================================

  const obtenerOpcionesMensuales = () => {
    if (!fechaInicio) return [];

    const diaDelMes = fechaInicio.date();
    const codigoDia = codigosDias[fechaInicio.day()];
    const nombreDia = diasSemana.find((dia) => dia.value === codigoDia)?.label;

    const posicion = Math.ceil(diaDelMes / 7);

    const nombresPosiciones = {
      1: 'primer',
      2: 'segundo',
      3: 'tercer',
      4: 'cuarto',
    };

    const opciones = [
      {
        value: 'dayOfMonth',
        label: `El día ${diaDelMes}`,
      },
    ];

    if (posicion <= 4) {
      opciones.push({
        value: 'weekdayPosition',
        label: `El ${nombresPosiciones[posicion]} ${nombreDia}`,
      });
    }

    const siguienteSemana = fechaInicio.add(7, 'day');

    if (siguienteSemana.month() !== fechaInicio.month()) {
      opciones.push({
        value: 'lastWeekday',
        label: `El último ${nombreDia}`,
      });
    }

    return opciones;
  };

  // =========================================================
  // OPCIONES DE REPETICIÓN
  // =========================================================

  const obtenerOpcionesRepeticion = () => {
    if (!fechaInicio) {
      return [{ value: 'none', label: 'No se repite' }];
    }

    const nombreDia = diasSemana.find(
      (dia) => dia.value === codigosDias[fechaInicio.day()]
    )?.label;

    return [
      { value: 'none', label: 'No se repite' },
      { value: 'daily', label: 'Cada día' },
      { value: 'weekly', label: `Cada semana el ${nombreDia}` },
      ...obtenerOpcionesMensuales().map((opcion) => ({
        value:
          opcion.value === 'dayOfMonth'
            ? 'monthly-day'
            : opcion.value === 'weekdayPosition'
              ? 'monthly-weekday'
              : 'monthly-last-weekday',
        label: opcion.label,
      })),
      { value: 'custom', label: 'Personalizar' },
    ];
  };

  // =========================================================
  // CAMBIAR RECURRENCIA
  // =========================================================

  const handleRecurrenciaChange = (value) => {
    setRecurrencia(value);

    if (value === 'none') {
      setRecurrenceConfig({
        tipo: 'daily',
        intervalo: 1,
        diasSemana: [],
        tipoMensual: null,
        finalizacion: 'never',
        fechaFin: null,
        cantidadRepeticiones: null,
      });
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
      setRecurrenceConfig((prev) => ({
        ...prev,
        tipo: 'weekly',
        intervalo: 1,
        diasSemana: [codigosDias[fechaInicio.day()]],
        tipoMensual: null,
      }));
      return;
    }

    if (value.startsWith('monthly-')) {
      const tiposMensuales = {
        'monthly-day': 'dayOfMonth',
        'monthly-weekday': 'weekdayPosition',
        'monthly-last-weekday': 'lastWeekday',
      };

      setRecurrenceConfig((prev) => ({
        ...prev,
        tipo: 'monthly',
        intervalo: 1,
        diasSemana: [],
        tipoMensual: tiposMensuales[value],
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
    if (!fechaInicio || recurrencia === 'none') return null;

    if (recurrencia === 'daily') {
      return 'FREQ=DAILY';
    }

    if (recurrencia === 'weekly') {
      return `FREQ=WEEKLY;BYDAY=${codigosDias[fechaInicio.day()]}`;
    }

    if (recurrencia === 'monthly-day') {
      return `FREQ=MONTHLY;BYMONTHDAY=${fechaInicio.date()}`;
    }

    if (recurrencia === 'monthly-weekday') {
      const posicion = Math.ceil(fechaInicio.date() / 7);
      return `FREQ=MONTHLY;BYDAY=${posicion}${codigosDias[fechaInicio.day()]}`;
    }

    if (recurrencia === 'monthly-last-weekday') {
      return `FREQ=MONTHLY;BYDAY=-1${codigosDias[fechaInicio.day()]}`;
    }

    if (recurrencia !== 'custom') return null;

    const reglas = [];

    if (recurrenceConfig.tipo === 'daily') {
      reglas.push('FREQ=DAILY');
    }

    if (recurrenceConfig.tipo === 'weekly') {
      reglas.push('FREQ=WEEKLY');
    }

    if (recurrenceConfig.tipo === 'monthly') {
      reglas.push('FREQ=MONTHLY');
    }

    if (recurrenceConfig.intervalo > 1) {
      reglas.push(`INTERVAL=${recurrenceConfig.intervalo}`);
    }

    if (
      recurrenceConfig.tipo === 'weekly' &&
      recurrenceConfig.diasSemana.length > 0
    ) {
      reglas.push(`BYDAY=${recurrenceConfig.diasSemana.join(',')}`);
    }

    if (recurrenceConfig.tipo === 'monthly') {
      if (recurrenceConfig.tipoMensual === 'dayOfMonth') {
        reglas.push(`BYMONTHDAY=${fechaInicio.date()}`);
      }

      if (recurrenceConfig.tipoMensual === 'weekdayPosition') {
        const posicion = Math.ceil(fechaInicio.date() / 7);
        reglas.push(`BYDAY=${posicion}${codigosDias[fechaInicio.day()]}`);
      }

      if (recurrenceConfig.tipoMensual === 'lastWeekday') {
        reglas.push(`BYDAY=-1${codigosDias[fechaInicio.day()]}`);
      }
    }

    if (recurrenceConfig.finalizacion === 'date' && recurrenceConfig.fechaFin) {
      reglas.push(`UNTIL=${recurrenceConfig.fechaFin.format('YYYYMMDD')}`);
    }

    if (
      recurrenceConfig.finalizacion === 'count' &&
      recurrenceConfig.cantidadRepeticiones
    ) {
      reglas.push(`COUNT=${recurrenceConfig.cantidadRepeticiones}`);
    }

    return reglas.join(';');
  };

  // =========================================================
  // OBTENER HORARIO SELECCIONADO
  // =========================================================

  const obtenerHorarioSeleccionado = () => {
    if (todoElDia) {
      return {
        inicio: fechaInicio.startOf('day'),
        fin: fechaFin.endOf('day'),
      };
    }

    return {
      inicio: fechaInicio
        .hour(horaInicio.hour())
        .minute(horaInicio.minute())
        .second(0),
      fin: fechaFin.hour(horaFin.hour()).minute(horaFin.minute()).second(0),
    };
  };

  // =========================================================
  // VALIDAR CAMPOS
  // =========================================================

  const validarCampos = () => {
    if (!fechaInicio) {
      setError('Seleccione una fecha de inicio.');
      return false;
    }

    if (!fechaFin) {
      setError('Seleccione una fecha de finalización.');
      return false;
    }

    if (fechaFin.isBefore(fechaInicio, 'day')) {
      setError(
        'La fecha de finalización no puede ser anterior a la fecha de inicio.'
      );
      return false;
    }

    if (!todoElDia && (!horaInicio || !horaFin)) {
      setError('Seleccione un horario de inicio y finalización.');
      return false;
    }

    if (!salasIds.length) {
      setError('Seleccione al menos una sala.');
      return false;
    }

    if (
      recurrencia === 'custom' &&
      recurrenceConfig.tipo === 'weekly' &&
      recurrenceConfig.diasSemana.length === 0
    ) {
      setError('Seleccione al menos un día de la semana.');
      return false;
    }

    if (
      recurrencia === 'custom' &&
      recurrenceConfig.tipo === 'monthly' &&
      !recurrenceConfig.tipoMensual
    ) {
      setError('Seleccione el tipo de repetición mensual.');
      return false;
    }

    if (
      recurrencia === 'custom' &&
      recurrenceConfig.finalizacion === 'date' &&
      !recurrenceConfig.fechaFin
    ) {
      setError('Seleccione la fecha de finalización de la recurrencia.');
      return false;
    }

    if (
      recurrencia === 'custom' &&
      recurrenceConfig.finalizacion === 'count' &&
      (!recurrenceConfig.cantidadRepeticiones ||
        recurrenceConfig.cantidadRepeticiones < 1)
    ) {
      setError('Ingrese una cantidad válida de repeticiones.');
      return false;
    }

    const { inicio, fin } = obtenerHorarioSeleccionado();

    if (!fin.isAfter(inicio)) {
      setError('La fecha y hora de finalización debe ser posterior al inicio.');
      return false;
    }

    if (
      recurrencia === 'custom' &&
      recurrenceConfig.finalizacion === 'date' &&
      recurrenceConfig.fechaFin &&
      recurrenceConfig.fechaFin.isBefore(fechaInicio, 'day')
    ) {
      setError(
        'La finalización de la recurrencia no puede ser anterior al inicio.'
      );
      return false;
    }

    if (!todoElDia) {
      const minutosInicio = horaInicio.hour() * 60 + horaInicio.minute();
      const minutosFin = horaFin.hour() * 60 + horaFin.minute();

      if (
        minutosInicio % 30 !== 0 ||
        minutosFin % 30 !== 0 ||
        (minutosFin - minutosInicio) % 30 !== 0
      ) {
        setError('Los horarios deben respetar intervalos de 30 minutos.');
        return false;
      }

      const esDiaOperativo = (fecha) => fecha.day() !== 0 && fecha.day() !== 6;
      const inicioEnHorarioOperativo =
        esDiaOperativo(fechaInicio) &&
        horaInicio.hour() >= 9 &&
        horaInicio.hour() < 20;
      const finEnHorarioOperativo =
        esDiaOperativo(fechaFin) &&
        (horaFin.hour() > 9 ||
          (horaFin.hour() === 9 && horaFin.minute() >= 0)) &&
        (horaFin.hour() < 20 ||
          (horaFin.hour() === 20 && horaFin.minute() === 0));

      if (!inicioEnHorarioOperativo || !finEnHorarioOperativo) {
        setError(
          'El inicio y el fin deben estar dentro del horario operativo, de lunes a viernes entre las 09:00 y las 20:00.'
        );
        return false;
      }
    }

    return true;
  };

  // =========================================================
  // REGLAS MENSUALES
  // =========================================================

  const coincideReglaMensual = (fecha, tipoMensual, fechaBase) => {
    if (tipoMensual === 'dayOfMonth') {
      return fecha.date() === fechaBase.date();
    }

    if (tipoMensual === 'weekdayPosition') {
      return (
        fecha.day() === fechaBase.day() &&
        Math.ceil(fecha.date() / 7) === Math.ceil(fechaBase.date() / 7)
      );
    }

    if (tipoMensual === 'lastWeekday') {
      if (fecha.day() !== fechaBase.day()) return false;

      return fecha.add(7, 'day').month() !== fecha.month();
    }

    return false;
  };

  // =========================================================
  // GENERAR FECHAS DE OCURRENCIAS
  // =========================================================

  const obtenerFechasOcurrencias = () => {
    const inicio = fechaInicio.startOf('day');

    if (recurrencia === 'none') {
      return [inicio];
    }

    let fechaLimite = inicio;

    if (recurrencia === 'custom' && recurrenceConfig.finalizacion === 'date') {
      fechaLimite = recurrenceConfig.fechaFin.startOf('day');
    }

    const cantidad =
      recurrencia === 'custom' && recurrenceConfig.finalizacion === 'count'
        ? Number(recurrenceConfig.cantidadRepeticiones)
        : null;

    // Se conserva el comportamiento actual:
    // las recurrencias sin límite validan la primera ocurrencia.
    if (recurrencia !== 'custom' || recurrenceConfig.finalizacion === 'never') {
      fechaLimite = inicio;
    }

    const intervalo =
      recurrencia === 'custom'
        ? Math.max(1, Number(recurrenceConfig.intervalo) || 1)
        : 1;

    const fechas = [];
    let cursor = inicio;
    let diasRevisados = 0;

    while (
      cursor.isBefore(fechaLimite, 'day') ||
      cursor.isSame(fechaLimite, 'day') ||
      (cantidad && fechas.length < cantidad)
    ) {
      if (diasRevisados > 36600) break;

      let coincide = false;

      const diasDesdeInicio = cursor.diff(inicio, 'day');

      const semanasDesdeInicio = Math.floor(
        cursor.startOf('week').diff(inicio.startOf('week'), 'day') / 7
      );

      const mesesDesdeInicio =
        (cursor.year() - inicio.year()) * 12 + cursor.month() - inicio.month();

      if (cursor.isSame(inicio, 'day')) {
        coincide = true;
      } else if (recurrencia === 'daily') {
        coincide = true;
      } else if (recurrencia === 'weekly') {
        coincide = cursor.day() === inicio.day();
      } else if (
        recurrencia === 'monthly-day' ||
        recurrencia === 'monthly-weekday' ||
        recurrencia === 'monthly-last-weekday'
      ) {
        const tipoMensual =
          recurrencia === 'monthly-day'
            ? 'dayOfMonth'
            : recurrencia === 'monthly-weekday'
              ? 'weekdayPosition'
              : 'lastWeekday';

        coincide =
          mesesDesdeInicio >= 0 &&
          coincideReglaMensual(cursor, tipoMensual, inicio);
      } else if (recurrencia === 'custom') {
        if (recurrenceConfig.tipo === 'daily') {
          coincide = diasDesdeInicio % intervalo === 0;
        }

        if (recurrenceConfig.tipo === 'weekly') {
          coincide =
            semanasDesdeInicio % intervalo === 0 &&
            recurrenceConfig.diasSemana.includes(codigosDias[cursor.day()]);
        }

        if (recurrenceConfig.tipo === 'monthly') {
          coincide =
            mesesDesdeInicio % intervalo === 0 &&
            coincideReglaMensual(cursor, recurrenceConfig.tipoMensual, inicio);
        }
      }

      if (coincide) {
        fechas.push(cursor);
      }

      cursor = cursor.add(1, 'day');
      diasRevisados += 1;

      if (cantidad && fechas.length >= cantidad) break;
      if (!cantidad && cursor.isAfter(fechaLimite, 'day')) break;
    }

    return fechas;
  };

  // =========================================================
  // BUSCAR UN BLOQUE EXACTO DE DISPONIBILIDAD
  // =========================================================

  const buscarSlot = (slots, inicio, fin) => {
    return slots.find((slot) => {
      if (!slot.inicio || !slot.fin) return false;

      return dayjs(slot.inicio).isSame(inicio) && dayjs(slot.fin).isSame(fin);
    });
  };

  // =========================================================
  // VALIDAR DISPONIBILIDAD DE LAS OCURRENCIAS
  // =========================================================

  const validarOcurrencias = (slots, fechasOcurrencias) => {
    const duracionDias = fechaFin
      .startOf('day')
      .diff(fechaInicio.startOf('day'), 'day');

    for (const fechaOcurrencia of fechasOcurrencias) {
      const fechaFinOcurrencia = fechaOcurrencia.add(duracionDias, 'day');

      // En eventos de todo el día se validan los días hábiles.
      if (todoElDia) {
        let fechaActual = fechaOcurrencia.startOf('day');

        while (
          fechaActual.isBefore(fechaFinOcurrencia, 'day') ||
          fechaActual.isSame(fechaFinOcurrencia, 'day')
        ) {
          const diaSemana = fechaActual.day();

          // Domingo = 0 y sábado = 6.
          if (diaSemana !== 0 && diaSemana !== 6) {
            let bloqueActual = fechaActual.hour(9).minute(0).second(0);

            const finDelDia = fechaActual.hour(20).minute(0).second(0);

            while (bloqueActual.isBefore(finDelDia)) {
              const siguienteBloque = bloqueActual.add(30, 'minute');

              const slot = buscarSlot(slots, bloqueActual, siguienteBloque);

              if (!slot || slot.disponible !== true) {
                const fecha = bloqueActual.format('DD/MM/YYYY');
                const horario = `${bloqueActual.format('HH:mm')} - ${siguienteBloque.format('HH:mm')}`;

                return {
                  disponible: false,
                  mensaje: `El horario no está disponible el ${fecha}, de ${horario}. ${
                    slot?.mensaje || 'El bloque no se encuentra disponible.'
                  }`,
                };
              }

              bloqueActual = siguienteBloque;
            }
          }

          fechaActual = fechaActual.add(1, 'day');
        }

        continue;
      }

      // Para horarios normales se validan los bloques operativos que intersectan el período.
      const inicioOcurrencia = fechaOcurrencia
        .hour(horaInicio.hour())
        .minute(horaInicio.minute())
        .second(0);

      const finOcurrencia = fechaFinOcurrencia
        .hour(horaFin.hour())
        .minute(horaFin.minute())
        .second(0);

      let fechaActual = fechaOcurrencia.startOf('day');

      while (
        fechaActual.isBefore(fechaFinOcurrencia, 'day') ||
        fechaActual.isSame(fechaFinOcurrencia, 'day')
      ) {
        if (fechaActual.day() !== 0 && fechaActual.day() !== 6) {
          for (let hora = 9; hora < 20; hora++) {
            for (const minuto of [0, 30]) {
              const inicioSlot = fechaActual
                .hour(hora)
                .minute(minuto)
                .second(0);
              const finSlot = inicioSlot.add(30, 'minute');
              const slotIntersectaIntervalo =
                inicioSlot.isBefore(finOcurrencia) &&
                finSlot.isAfter(inicioOcurrencia);

              if (!slotIntersectaIntervalo) {
                continue;
              }

              const slot = buscarSlot(slots, inicioSlot, finSlot);

              if (!slot || slot.disponible !== true) {
                const fecha = inicioSlot.format('DD/MM/YYYY');
                const horario = `${inicioSlot.format('HH:mm')} - ${finSlot.format('HH:mm')}`;

                return {
                  disponible: false,
                  mensaje: `El horario no está disponible el ${fecha}, de ${horario}. ${
                    slot?.mensaje || 'El bloque no se encuentra disponible.'
                  }`,
                };
              }
            }
          }
        }

        fechaActual = fechaActual.add(1, 'day');
      }
    }

    return { disponible: true };
  };

  // =========================================================
  // CONSULTAR Y VALIDAR DISPONIBILIDAD
  // =========================================================

  const validarDisponibilidad = async () => {
    const fechasOcurrencias = obtenerFechasOcurrencias();

    if (!fechasOcurrencias.length) {
      return {
        disponible: false,
        mensaje: 'No se encontraron fechas para la recurrencia seleccionada.',
      };
    }

    if (!consultarDisponibilidad) {
      return {
        disponible: false,
        mensaje: 'No se pudo consultar la disponibilidad de las salas.',
      };
    }

    const duracionDias = fechaFin
      .startOf('day')
      .diff(fechaInicio.startOf('day'), 'day');

    const desde = fechasOcurrencias[0];

    // El endpoint recibe la fecha final como límite exclusivo.
    // Por eso se suma un día al último día que debe consultarse.
    const hasta = fechasOcurrencias[fechasOcurrencias.length - 1].add(
      duracionDias + 1,
      'day'
    );

    const slots = await consultarDisponibilidad(desde, hasta);

    return validarOcurrencias(slots, fechasOcurrencias);
  };

  // =========================================================
  // GUARDAR CONFIGURACIÓN
  // =========================================================

  const guardarConfiguracion = async () => {
    setError('');

    if (!validarCampos()) return;

    setValidandoDisponibilidad(true);

    try {
      const resultadoDisponibilidad = await validarDisponibilidad();

      if (!resultadoDisponibilidad.disponible) {
        setError(resultadoDisponibilidad.mensaje);
        return;
      }

      const configuracion = {
        fechaInicio: fechaInicio.format('YYYY-MM-DD'),
        horaInicio: todoElDia ? '00:00' : horaInicio.format('HH:mm'),
        horaFin: todoElDia ? '23:59' : horaFin.format('HH:mm'),
        fechaFin: fechaFin.format('YYYY-MM-DD'),
        recurrencia: construirRRule(),
      };

      const aceptado = await onActivityConfigurationChange(configuracion);

      if (aceptado === false) {
        return;
      }

      onClose?.();
    } catch (err) {
      console.error('Error validando disponibilidad:', err);

      setError(
        err?.message || 'Ocurrió un error al validar la disponibilidad.'
      );
    } finally {
      setValidandoDisponibilidad(false);
    }
  };

  // =========================================================
  // RENDER
  // =========================================================

  const mostrarFechaFin =
    todoElDia ||
    Boolean(fechaInicio && fechaFin && !fechaFin.isSame(fechaInicio, 'day'));

  return (
    <Stack spacing={2.5}>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={2}
        sx={{
          width: '100%',
          alignItems: { xs: 'stretch', sm: 'center' },
        }}
      >
        <DatePicker
          label="Fecha de inicio"
          format="DD/MM/YYYY"
          value={fechaInicio}
          onChange={(value) => {
            const fechaFinCoincideConInicio =
              fechaInicio && fechaFin && fechaFin.isSame(fechaInicio, 'day');

            setFechaInicio(value);

            if (!value) {
              setFechaFin(null);
              setError('');
              return;
            }

            if (
              !fechaFin ||
              fechaFinCoincideConInicio ||
              fechaFin.isBefore(value, 'day')
            ) {
              setFechaFin(value);
            }

            setError('');
          }}
          sx={{ flex: 1 }}
          slotProps={{
            textField: { fullWidth: true },
          }}
        />

        {!todoElDia && (
          <>
            <TimePicker
              label="Desde"
              value={horaInicio}
              onChange={(value) => {
                setHoraInicio(value);
                setError('');
              }}
              ampm={false}
              format="HH:mm"
              sx={{ flex: 1 }}
              slotProps={{
                textField: { fullWidth: true },
              }}
            />
          </>
        )}

        {mostrarFechaFin && (
          <DatePicker
            label="Fecha de finalización"
            format="DD/MM/YYYY"
            value={fechaFin}
            minDate={fechaInicio || undefined}
            onChange={(value) => {
              setFechaFin(value);
              setError('');
            }}
            sx={{ flex: 1 }}
            slotProps={{
              textField: { fullWidth: true },
            }}
          />
        )}

        {!todoElDia && (
          <TimePicker
            label="Hasta"
            value={horaFin}
            onChange={(value) => {
              setHoraFin(value);
              setError('');
            }}
            ampm={false}
            format="HH:mm"
            sx={{ flex: 1 }}
            slotProps={{
              textField: { fullWidth: true },
            }}
          />
        )}
      </Stack>

      <FormControlLabel
        control={
          <Checkbox
            checked={todoElDia}
            onChange={(event) => {
              const checked = event.target.checked;

              setTodoElDia(checked);
              setError('');

              if (!checked) {
                const horario = obtenerHorarioPorDefecto();
                setHoraInicio(horario.horaInicio);
                setHoraFin(horario.horaFin);
              } else {
                setHoraInicio(dayjs('2000-01-01T00:00'));
                setHoraFin(dayjs('2000-01-01T23:59'));
              }
            }}
          />
        }
        label="Todo el día"
      />

      <FormControl fullWidth>
        <InputLabel id="actividad-recurrencia-label">Repetición</InputLabel>

        <Select
          labelId="actividad-recurrencia-label"
          value={recurrencia}
          label="Repetición"
          onChange={(event) => handleRecurrenciaChange(event.target.value)}
        >
          {obtenerOpcionesRepeticion().map((opcion) => (
            <MenuItem key={opcion.value} value={opcion.value}>
              {opcion.label}
            </MenuItem>
          ))}
        </Select>
      </FormControl>

      {recurrencia === 'custom' && (
        <Stack spacing={2}>
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={1.5}
            alignItems={{ xs: 'stretch', sm: 'center' }}
          >
            <Typography>Repetir cada</Typography>

            <TextField
              type="number"
              value={recurrenceConfig.intervalo}
              onChange={(event) => {
                const valor = event.target.value;

                setRecurrenceConfig((prev) => ({
                  ...prev,
                  intervalo: valor === '' ? 1 : Math.max(1, Number(valor)),
                }));
              }}
              slotProps={{
                htmlInput: { min: 1, step: 1 },
              }}
              sx={{ width: { xs: '100%', sm: 90 } }}
            />

            <FormControl sx={{ minWidth: 140 }}>
              <Select
                value={recurrenceConfig.tipo}
                onChange={(event) => {
                  setRecurrenceConfig((prev) => ({
                    ...prev,
                    tipo: event.target.value,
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

          {recurrenceConfig.tipo === 'weekly' && (
            <Box>
              <Typography variant="subtitle2" sx={{ mb: 1 }}>
                Repetir los días
              </Typography>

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
                {diasSemana.map((dia) => (
                  <ToggleButton key={dia.value} value={dia.value}>
                    {dia.label}
                  </ToggleButton>
                ))}
              </ToggleButtonGroup>
            </Box>
          )}

          {recurrenceConfig.tipo === 'monthly' && (
            <FormControl fullWidth>
              <InputLabel id="actividad-tipo-mensual-label">
                Repetición mensual
              </InputLabel>

              <Select
                labelId="actividad-tipo-mensual-label"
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
          )}

          <Box>
            <Typography variant="subtitle2" sx={{ mb: 1 }}>
              Termina
            </Typography>

            <Stack spacing={1.5}>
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

              <Stack
                direction={{ xs: 'column', sm: 'row' }}
                spacing={1}
                alignItems={{ xs: 'stretch', sm: 'center' }}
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
                  value={recurrenceConfig.fechaFin}
                  onChange={(value) => {
                    setRecurrenceConfig((prev) => ({
                      ...prev,
                      fechaFin: value,
                    }));
                  }}
                  disabled={recurrenceConfig.finalizacion !== 'date'}
                  minDate={fechaInicio || undefined}
                  slotProps={{
                    textField: {
                      size: 'small',
                      fullWidth: true,
                    },
                  }}
                />
              </Stack>

              <Stack
                direction={{ xs: 'column', sm: 'row' }}
                spacing={1}
                alignItems={{ xs: 'stretch', sm: 'center' }}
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
                      cantidadRepeticiones:
                        valor === '' ? null : Math.max(1, Number(valor)),
                    }));
                  }}
                  disabled={recurrenceConfig.finalizacion !== 'count'}
                  size="small"
                  slotProps={{
                    htmlInput: { min: 1, step: 1 },
                  }}
                  sx={{ width: { xs: '100%', sm: 110 } }}
                />

                <Typography>repeticiones</Typography>
              </Stack>
            </Stack>
          </Box>
        </Stack>
      )}

      {error && <FormHelperText error>{error}</FormHelperText>}

      <Box
        sx={{
          display: 'flex',
          justifyContent: 'flex-end',
          mt: 1,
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
    </Stack>
  );
};

export default ActividadEducativaDateConfiguration;
