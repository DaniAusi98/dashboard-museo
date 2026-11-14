import { useCallback, useMemo, useRef, useState } from 'react';

import {
  Backdrop,
  Box,
  CircularProgress,
  Stack,
  Typography,
} from '@mui/material';

import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import esLocale from '@fullcalendar/core/locales/es';

import CalendarToolbar from '../../mainCalendar/CalendarToolbar';
import { getGuideAvailability } from './guideScheduleService';
import GuideDaySchedule from './GuideDaySchedule';

const disponibilidadVacia = {
  desde: null,
  hasta: null,
  guiasDisponible: [],
};

const obtenerFechaKey = (fecha) => {
  const year = fecha.getFullYear();
  const month = String(fecha.getMonth() + 1).padStart(2, '0');
  const day = String(fecha.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
};

const GuideScheduleCalendar = () => {
  const calendarRef = useRef(null);

  const [view, setView] = useState('dayGridMonth');
  const [title, setTitle] = useState('');
  const [selectedDate, setSelectedDate] = useState(null);
  const [anchorEl, setAnchorEl] = useState(null);
  const [availability, setAvailability] = useState(disponibilidadVacia);
  const [loading, setLoading] = useState(false);

  // Generar eventos a partir de las ausencias de cada guía.
  const eventosAusencias = useMemo(() => {
    return availability.guiasDisponible.flatMap((guia) =>
      (guia.ausenciaGuiaDtos ?? []).map((ausencia) => ({
        id: `${guia.guiaId}-${ausencia.fechaDesde}-${ausencia.fechaHasta}`,
        title: `${guia.nombre} ${guia.apellido} — ${ausencia.motivo || 'Sin motivo especificado'}`,
        start: ausencia.fechaDesde,
        end: ausencia.fechaHasta,
        allDay: false,
        classNames: ['ausencia-evento'],
      }))
    );
  }, [availability.guiasDisponible]);

  // Verificar si al menos un guía tiene una franja disponible.
  const hayGuiasDisponibles = useCallback(
    (fecha) => {
      return availability.guiasDisponible.some((guia) =>
        (guia.fechasDisponiblesDtos ?? []).some(
          (franja) => franja.fecha === fecha && franja.disponible
        )
      );
    },
    [availability.guiasDisponible]
  );

  // Verificar si existen franjas para ese día y ninguna está disponible.
  const diaSinDisponibilidad = useCallback(
    (fecha) => {
      const tieneFranjas = availability.guiasDisponible.some((guia) =>
        (guia.fechasDisponiblesDtos ?? []).some(
          (franja) => franja.fecha === fecha
        )
      );

      return tieneFranjas && !hayGuiasDisponibles(fecha);
    },
    [availability.guiasDisponible, hayGuiasDisponibles]
  );

  const loadAvailability = useCallback(async (dateInfo) => {
    try {
      setLoading(true);

      const data = await getGuideAvailability(
        dateInfo.startStr,
        dateInfo.endStr
      );

      setAvailability({
        desde: data?.desde ?? null,
        hasta: data?.hasta ?? null,
        guiasDisponible: data?.guiasDisponible ?? [],
      });
    } catch (error) {
      console.error('Error al obtener disponibilidad:', error);
      setAvailability(disponibilidadVacia);
    } finally {
      setLoading(false);
    }
  }, []);

  const handleDatesSet = useCallback(
    (dateInfo) => {
      setTitle(dateInfo.view.title);
      setView(dateInfo.view.type);
      loadAvailability(dateInfo);
    },
    [loadAvailability]
  );

  const handleDateClick = (info) => {
    const fecha = info.dateStr.slice(0, 10);

    if (!hayGuiasDisponibles(fecha)) return;

    setSelectedDate(fecha);
    setAnchorEl(info.dayEl);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleViewChange = (newView) => {
    const calendarApi = calendarRef.current?.getApi();

    if (!calendarApi) return;

    calendarApi.changeView(newView);
    setView(newView);
  };

  const handleRefresh = () => {
    const calendarApi = calendarRef.current?.getApi();

    if (!calendarApi) return;

    loadAvailability({
      startStr: calendarApi.view.activeStart.toISOString(),
      endStr: calendarApi.view.activeEnd.toISOString(),
    });
  };

  const handleDayCellClassNames = (info) => {
    const fecha = obtenerFechaKey(info.date);

    return diaSinDisponibilidad(fecha) ? ['dia-sin-disponibilidad'] : [];
  };

  return (
    <Box>
      <CalendarToolbar
        view={view}
        setView={handleViewChange}
        title={title}
        calendarRef={calendarRef}
        onRefresh={handleRefresh}
        loading={loading}
      />

      <Box
        sx={{
          position: 'relative',
          bgcolor: 'background.paper',

          // Días sin disponibilidad.
          '& .fc-daygrid-day.dia-sin-disponibilidad': {
            backgroundColor: '#eeeeee',
          },

          '& .fc-daygrid-day.dia-sin-disponibilidad .fc-daygrid-day-frame': {
            backgroundColor: '#eeeeee',
          },

          '& .fc-timegrid-col.dia-sin-disponibilidad': {
            backgroundColor: '#eeeeee',
          },

          // Ausencias.
          '& .fc-event.ausencia-evento': {
            backgroundColor: 'transparent',
            border: 'none',
            padding: '1px 2px',
            cursor: 'default',
          },

          '& .fc-event.ausencia-evento .fc-event-main': {
            color: 'text.primary',
          },
        }}
      >
        <FullCalendar
          ref={calendarRef}
          plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
          initialView="dayGridMonth"
          locale={esLocale}
          weekends={false}
          headerToolbar={false}
          height="auto"
          events={eventosAusencias}
          eventDisplay="block"
          eventContent={(info) => (
            <Box
              component="span"
              sx={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 0.75,
                width: '100%',
                overflow: 'hidden',
                fontSize: '0.85rem',
                fontWeight: 500,
              }}
            >
              <Box
                component="span"
                sx={{
                  width: 10,
                  height: 10,
                  minWidth: 10,
                  borderRadius: '2px',
                  bgcolor: '#d32f2f',
                }}
              />

              <Box
                component="span"
                sx={{
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {info.event.title}
              </Box>
            </Box>
          )}
          dayCellClassNames={handleDayCellClassNames}
          dateClick={handleDateClick}
          datesSet={handleDatesSet}
        />

        <Backdrop
          open={loading}
          sx={{
            position: 'absolute',
            inset: 0,
            zIndex: 10,
            color: 'white',
          }}
        >
          <CircularProgress color="inherit" />
        </Backdrop>
      </Box>

      {/* Leyenda */}
      <Stack
        direction="row"
        sx={{
          alignItems: 'center',
          gap: 1,
          mt: 1.5,
          mb: 1,
        }}
      >
        <Box
          component="span"
          sx={{
            width: 9,
            height: 9,
            borderRadius: '50%',
            bgcolor: '#d32f2f',
          }}
        />

        <Typography variant="body2" color="text.secondary">
          Ausencia de guía
        </Typography>
      </Stack>

      <GuideDaySchedule
        anchorEl={anchorEl}
        selectedDate={selectedDate}
        guias={availability.guiasDisponible}
        onClose={handleClose}
        onAgregarAusencia={(guia) => {
          console.log('Registrar ausencia para:', guia);
        }}
      />
    </Box>
  );
};

export default GuideScheduleCalendar;
