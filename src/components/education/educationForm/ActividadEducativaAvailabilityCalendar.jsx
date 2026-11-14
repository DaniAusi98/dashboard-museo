import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import dayjs from 'dayjs';

import esLocale from '@fullcalendar/core/locales/es';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CircularProgress from '@mui/material/CircularProgress';

import { API_URL } from '../../../services/api';
import { authService } from '../../../lib/auth';

import ActividadEducativaDateConfigurationResponsive from './ActividadEducativaDateConfigurationResponsive';

import CalendarToolbar from '../../mainCalendar/CalendarToolbar';

const ActividadEducativaAvailabilityCalendar = forwardRef(
  (
    {
      salasIds = [],
      actividadEducativaIdExcluir = null,
      onActivityConfigurationChange,
    },
    ref
  ) => {
    const calendarRef = useRef(null);
    const calendarContainerRef = useRef(null);

    const [events, setEvents] = useState([]);
    const [slotsOriginales, setSlotsOriginales] = useState([]);
    const [loading, setLoading] = useState(false);

    const [configurationOpen, setConfigurationOpen] = useState(false);
    const [initialDates, setInitialDates] = useState(null);
    const [configurationPosition, setConfigurationPosition] = useState(null);

    const [slotsNoDisponibles, setSlotsNoDisponibles] = useState([]);

    const [view, setView] = useState('dayGridMonth');
    const [title, setTitle] = useState('');

    // =========================================================
    // CONSULTAR DISPONIBILIDAD DE UN PERÍODO
    // =========================================================

    const consultarDisponibilidad = async (desde, hasta) => {
      if (!salasIds.length) {
        return [];
      }

      const params = new URLSearchParams({
        desde: dayjs(desde).format('YYYY-MM-DD'),
        hasta: dayjs(hasta).format('YYYY-MM-DD'),
      });

      salasIds.forEach((salaId) => {
        params.append('salasIds', salaId);
      });

      if (actividadEducativaIdExcluir) {
        params.append(
          'actividadEducativaIdExcluir',
          actividadEducativaIdExcluir
        );
      }

      const response = await authService.authenticatedFetch(
        `${API_URL}/api/v1/ActividadEducativa/disponibilidadactividadeseducativas?${params.toString()}`,
        {
          method: 'GET',
        }
      );

      if (!response.ok) {
        throw new Error('Error al obtener disponibilidad.');
      }

      const result = await response.json();

      return result?.data?.horariosDisponibles ?? [];
    };

    // =========================================================
    // FETCH DISPONIBILIDAD DEL CALENDARIO
    // =========================================================

    const fetchAvailableTimes = async (startStr, endStr) => {
      if (!salasIds.length) {
        setEvents([]);
        setSlotsOriginales([]);
        setSlotsNoDisponibles([]);
        return;
      }

      try {
        setLoading(true);

        const slots = await consultarDisponibilidad(startStr, endStr);

        setSlotsOriginales(slots);

        const slotsNoDisponiblesActuales = slots.filter(
          (slot) => slot.disponible !== true
        );

        setSlotsNoDisponibles(slotsNoDisponiblesActuales);

        const eventosDisponibilidad = slots.map((slot) => ({
          start: slot.inicio,
          end: slot.fin,
          display: 'background',
          backgroundColor: slot.disponible ? '#d9f0df' : '#bdbdbd',
          extendedProps: {
            disponible: slot.disponible,
          },
        }));

        setEvents(eventosDisponibilidad);
      } catch (error) {
        console.error('Error obteniendo disponibilidad:', error);

        setEvents([]);
        setSlotsOriginales([]);
        setSlotsNoDisponibles([]);
      } finally {
        setLoading(false);
      }
    };

    // =========================================================
    // REFRESH DESDE EL PADRE
    // =========================================================

    useImperativeHandle(
      ref,
      () => ({
        refreshAvailability() {
          const calendarApi = calendarRef.current?.getApi();

          if (!calendarApi) return;

          const currentView = calendarApi.view;

          fetchAvailableTimes(currentView.activeStart, currentView.activeEnd);
        },
      }),
      [salasIds, actividadEducativaIdExcluir]
    );

    // =========================================================
    // RECARGAR CUANDO CAMBIAN LAS SALAS O LA ACTIVIDAD EXCLUIDA
    // =========================================================

    useEffect(() => {
      const calendarApi = calendarRef.current?.getApi();

      if (!calendarApi) return;

      const currentView = calendarApi.view;

      fetchAvailableTimes(currentView.activeStart, currentView.activeEnd);
    }, [salasIds.join(','), actividadEducativaIdExcluir]);

    // =========================================================
    // DETERMINAR SI UN DÍA ESTÁ BLOQUEADO
    // =========================================================

    const isDayBlocked = (date) => {
      const fecha = dayjs(date).format('YYYY-MM-DD');

      const slotsDelDia = slotsOriginales.filter(
        (slot) => dayjs(slot.inicio).format('YYYY-MM-DD') === fecha
      );

      return (
        slotsDelDia.length === 0 ||
        slotsDelDia.every((slot) => slot.disponible !== true)
      );
    };

    // =========================================================
    // VALIDAR SELECCIÓN DE HORARIOS
    // =========================================================

    const permitirSeleccion = (selectInfo) => {
      const api = calendarRef.current?.getApi();

      if (api?.view.type === 'dayGridMonth') {
        return true;
      }

      if (loading || slotsOriginales.length === 0) {
        return false;
      }

      const inicio = dayjs(selectInfo.start);
      const fin = dayjs(selectInfo.end);

      let cursor = inicio;

      while (cursor.isBefore(fin)) {
        const siguiente = cursor.add(30, 'minute');

        const slot = slotsOriginales.find(
          (item) =>
            dayjs(item.inicio).isSame(cursor) &&
            dayjs(item.fin).isSame(siguiente)
        );

        if (!slot || slot.disponible !== true) {
          return false;
        }

        cursor = siguiente;
      }

      return true;
    };

    // =========================================================
    // OBTENER HORARIO POR DEFECTO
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
    // ABRIR CONFIGURACIÓN
    // =========================================================

    const abrirConfiguracion = (fechas) => {
      setInitialDates(fechas);

      const rect = calendarContainerRef.current?.getBoundingClientRect();

      setConfigurationPosition({
        top: rect ? rect.top + rect.height / 2 : window.innerHeight / 2,
        left: rect ? rect.left + rect.width / 2 : window.innerWidth / 2,
      });

      setConfigurationOpen(true);
    };

    // =========================================================
    // SELECCIÓN DE FECHA / HORARIO
    // =========================================================

    const handleDateSelect = (selectInfo) => {
      const { start, end, view } = selectInfo;

      const calendarApi = calendarRef.current?.getApi();

      if (!calendarApi) return;

      const selectedStart = dayjs(start);
      const selectedEnd = dayjs(end);

      if (view.type === 'dayGridMonth') {
        if (isDayBlocked(start)) {
          calendarApi.unselect();
          return;
        }

        const fecha = selectedStart.format('YYYY-MM-DD');

        const { horaInicio, horaFin } = obtenerHorarioPorDefecto();

        abrirConfiguracion({
          fechaInicio: fecha,
          fechaFin: fecha,
          horaInicio: horaInicio.format('HH:mm'),
          horaFin: horaFin.format('HH:mm'),
        });

        return;
      }

      if (!permitirSeleccion(selectInfo)) {
        calendarApi.unselect();
        return;
      }

      abrirConfiguracion({
        fechaInicio: selectedStart.format('YYYY-MM-DD'),
        fechaFin: selectedStart.format('YYYY-MM-DD'),
        horaInicio: selectedStart.format('HH:mm'),
        horaFin: selectedEnd.format('HH:mm'),
      });
    };

    // =========================================================
    // CAMBIO DE RANGO DEL CALENDARIO
    // =========================================================

    const handleDatesSet = (dateInfo) => {
      setView(dateInfo.view.type);
      setTitle(dateInfo.view.title);

      fetchAvailableTimes(dateInfo.start, dateInfo.end);
    };

    // =========================================================
    // CERRAR CONFIGURACIÓN
    // =========================================================

    const handleCloseConfiguration = () => {
      setConfigurationOpen(false);
      setInitialDates(null);
      setConfigurationPosition(null);

      calendarRef.current?.getApi()?.unselect();
    };

    // =========================================================
    // RENDER
    // =========================================================

    return (
      <Card ref={calendarContainerRef}>
        <CardContent
          sx={{
            '& .blocked-day': {
              backgroundColor: '#f3f4f6 !important',
              opacity: 0.6,
              cursor: 'not-allowed',
            },
          }}
        >
          <Box sx={{ position: 'relative' }}>
            <CalendarToolbar
              calendarRef={calendarRef}
              view={view}
              setView={setView}
              title={title}
            />

            {loading && (
              <Box
                sx={{
                  position: 'absolute',
                  top: 60,
                  right: 20,
                  zIndex: 10,
                }}
              >
                <CircularProgress size={24} />
              </Box>
            )}

            <FullCalendar
              ref={calendarRef}
              plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
              initialView="timeGridWeek"
              headerToolbar={false}
              locale={esLocale}
              timeZone="local"
              height="auto"
              allDaySlot={false}
              slotMinTime="08:00:00"
              slotMaxTime="21:00:00"
              slotDuration="00:30:00"
              selectable={true}
              selectAllow={permitirSeleccion}
              selectMirror={true}
              select={handleDateSelect}
              events={events}
              dayCellClassNames={(info) =>
                isDayBlocked(info.date) ? ['blocked-day'] : []
              }
              datesSet={handleDatesSet}
            />
          </Box>
        </CardContent>

        <ActividadEducativaDateConfigurationResponsive
          open={configurationOpen}
          position={configurationPosition}
          onClose={handleCloseConfiguration}
          initialDates={initialDates}
          onActivityConfigurationChange={onActivityConfigurationChange}
          slotsNoDisponibles={slotsNoDisponibles}
          salasIds={salasIds}
          consultarDisponibilidad={consultarDisponibilidad}
        />
      </Card>
    );
  }
);

ActividadEducativaAvailabilityCalendar.displayName =
  'ActividadEducativaAvailabilityCalendar';

export default ActividadEducativaAvailabilityCalendar;
