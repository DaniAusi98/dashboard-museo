import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useState,
  useRef,
} from 'react';
import dayjs from 'dayjs';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';

import { Box, Card, CardContent, CircularProgress } from '@mui/material';

import { API_URL } from '../../services/api';
import { authService } from '../../lib/auth';

import EventDateConfigurationResponsive from './EventDateConfigurationResponsive';
import CalendarToolbar from '../mainCalendar/CalendarToolbar';

const EventAvailabilityCalendar = forwardRef(
  (
    { salasIds = [], eventoIdExcluir = null, onEventConfigurationChange },
    ref
  ) => {
    const [events, setEvents] = useState([]);
    const [slotsOriginales, setSlotsOriginales] = useState([]);
    const [loading, setLoading] = useState(false);
    const [configurationOpen, setConfigurationOpen] = useState(false);
    const [initialDates, setInitialDates] = useState(null);
    const [configurationPosition, setConfigurationPosition] = useState(null);
    const [slotsNoDisponibles, setSlotsNoDisponibles] = useState([]);

    const [view, setView] = useState('dayGridMonth');
    const [title, setTitle] = useState('');

    const calendarRef = useRef(null);
    const calendarContainerRef = useRef(null);

    const isDayBlocked = (date) => {
      const fechaStr = dayjs(date).format('YYYY-MM-DD');

      const slotsDelDia = slotsOriginales.filter(
        (slot) => dayjs(slot.inicio).format('YYYY-MM-DD') === fechaStr
      );

      return (
        slotsDelDia.length === 0 ||
        slotsDelDia.every((slot) => slot.disponible === false)
      );
    };

    // =========================================================
    // CONSULTAR DISPONIBILIDAD DE UN PERÍODO
    // =========================================================

    const consultarDisponibilidad = async (fechaDesde, fechaHasta) => {
      if (!salasIds || salasIds.length === 0) {
        return null;
      }

      const params = new URLSearchParams();

      params.append('desde', fechaDesde);
      params.append('hasta', fechaHasta);

      salasIds.forEach((salaId) => {
        params.append('salasIds', salaId);
      });

      // Al reprogramar, excluimos el evento actual de los conflictos.
      if (eventoIdExcluir) {
        params.append('eventoIdExcluir', eventoIdExcluir);
      }

      const response = await authService.authenticatedFetch(
        `${API_URL}/api/v1/eventos/disponibilidad?${params.toString()}`,
        {
          method: 'GET',
        }
      );

      if (!response.ok) {
        throw new Error('Error al obtener disponibilidad');
      }

      const result = await response.json();

      return result?.data?.horariosDisponibles ?? [];
    };

    // =========================================================
    // CREAR EVENTOS DE FONDO PARA LA DISPONIBILIDAD
    // =========================================================

    const crearEventosDisponibilidad = (slots, start, end) => {
      const slotsMap = new Map(
        slots.map((slot) => [
          dayjs(slot.inicio).format('YYYY-MM-DD HH:mm'),
          slot,
        ])
      );

      const eventos = [];

      let fecha = dayjs(start).startOf('day');
      const fechaFin = dayjs(end).startOf('day');

      while (fecha.isBefore(fechaFin)) {
        if (fecha.day() !== 0 && fecha.day() !== 6) {
          const franjas = [];

          for (let hora = 8; hora < 21; hora++) {
            for (const minuto of [0, 30]) {
              const inicio = fecha.hour(hora).minute(minuto).second(0);
              const fin = inicio.add(30, 'minute');

              const slot = slotsMap.get(inicio.format('YYYY-MM-DD HH:mm'));

              franjas.push({
                inicio,
                fin,
                disponible: slot?.disponible === true,
              });
            }
          }

          let grupo = null;

          franjas.forEach((franja) => {
            if (
              grupo &&
              grupo.disponible === franja.disponible &&
              grupo.fin.isSame(franja.inicio)
            ) {
              grupo.fin = franja.fin;
              return;
            }

            if (grupo) {
              eventos.push({
                start: grupo.inicio.format('YYYY-MM-DDTHH:mm:ss'),
                end: grupo.fin.format('YYYY-MM-DDTHH:mm:ss'),
                display: 'background',
                backgroundColor: grupo.disponible ? '#d9f0df' : '#bdbdbd',
                extendedProps: {
                  disponible: grupo.disponible,
                },
              });
            }

            grupo = {
              inicio: franja.inicio,
              fin: franja.fin,
              disponible: franja.disponible,
            };
          });

          if (grupo) {
            eventos.push({
              start: grupo.inicio.format('YYYY-MM-DDTHH:mm:ss'),
              end: grupo.fin.format('YYYY-MM-DDTHH:mm:ss'),
              display: 'background',
              backgroundColor: grupo.disponible ? '#d9f0df' : '#bdbdbd',
              extendedProps: {
                disponible: grupo.disponible,
              },
            });
          }
        }

        fecha = fecha.add(1, 'day');
      }

      return eventos;
    };

    // =========================================================
    // FETCH DISPONIBILIDAD DEL CALENDARIO
    // =========================================================

    const fetchAvailableTimes = async (startStr, endStr) => {
      if (!salasIds || salasIds.length === 0) {
        setEvents([]);
        setSlotsOriginales([]);
        setSlotsNoDisponibles([]);
        return;
      }

      setLoading(true);

      try {
        const fechaDesde = dayjs(startStr).format('YYYY-MM-DD');
        const fechaHasta = dayjs(endStr).format('YYYY-MM-DD');

        const slots = await consultarDisponibilidad(fechaDesde, fechaHasta);

        setSlotsNoDisponibles(
          slots.filter((slot) => slot.disponible === false)
        );

        setSlotsOriginales(slots);

        const eventosDisponibilidad = crearEventosDisponibilidad(
          slots,
          startStr,
          endStr
        );

        setEvents(eventosDisponibilidad);
      } catch (error) {
        console.error('Error fetching disponibilidad:', error);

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
        refreshAvailability: () => {
          if (calendarRef.current) {
            const api = calendarRef.current.getApi();

            fetchAvailableTimes(api.view.activeStart, api.view.activeEnd);
          }
        },
      }),
      [salasIds, eventoIdExcluir]
    );

    // =========================================================
    // RECARGAR DISPONIBILIDAD CUANDO CAMBIAN LAS SALAS O EL EVENTO
    // =========================================================

    useEffect(() => {
      if (calendarRef.current) {
        const api = calendarRef.current.getApi();

        fetchAvailableTimes(api.view.activeStart, api.view.activeEnd);
      }
    }, [salasIds.join(','), eventoIdExcluir]);

    // =========================================================
    // PERMITIR SELECCIÓN SEGÚN DISPONIBILIDAD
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
    // ABRIR CONFIGURACIÓN DEL EVENTO
    // =========================================================

    const abrirConfiguracionEvento = (selectInfo) => {
      const api = calendarRef.current.getApi();

      let initialConfiguration;

      if (api.view.type === 'dayGridMonth') {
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

        initialConfiguration = {
          fechaInicio: dayjs(selectInfo.startStr).format('YYYY-MM-DD'),
          horaInicio: horaInicio.format('HH:mm'),
          horaFin: horaFin.format('HH:mm'),
        };
      } else {
        initialConfiguration = {
          fechaInicio: dayjs(selectInfo.startStr).format('YYYY-MM-DD'),
          horaInicio: dayjs(selectInfo.startStr).format('HH:mm'),
          horaFin: dayjs(selectInfo.endStr).format('HH:mm'),
        };
      }

      setInitialDates(initialConfiguration);

      const container = calendarContainerRef.current;

      if (container) {
        const rect = container.getBoundingClientRect();

        setConfigurationPosition({
          top: rect.top + rect.height / 2,
          left: rect.left + rect.width / 2,
        });
      }

      setConfigurationOpen(true);
    };

    // =========================================================
    // CERRAR CONFIGURACIÓN
    // =========================================================

    const handleCloseConfiguration = () => {
      document.activeElement?.blur();

      setConfigurationOpen(false);
      setInitialDates(null);
      setConfigurationPosition(null);

      calendarRef.current?.getApi()?.unselect();
    };

    // =========================================================
    // CONFIGURACIÓN FINAL DEL EVENTO
    // =========================================================

    const handleConfigurationChange = async (configuracion) => {
      const aceptado = await onEventConfigurationChange?.(configuracion);

      if (aceptado === false) {
        return false;
      }

      document.activeElement?.blur();

      setConfigurationOpen(false);
      setInitialDates(null);
      setConfigurationPosition(null);

      return true;
    };

    // =========================================================
    // MANEJO DE SELECCIÓN
    // =========================================================

    const handleSelectSlot = (selectInfo) => {
      const api = calendarRef.current.getApi();

      if (api.view.type === 'dayGridMonth') {
        const fechaCeldaStr = dayjs(selectInfo.startStr).format('YYYY-MM-DD');

        if (isDayBlocked(fechaCeldaStr)) {
          api.unselect();
          return;
        }

        abrirConfiguracionEvento(selectInfo);
        return;
      }

      if (isDayBlocked(selectInfo.startStr)) {
        api.unselect();
        return;
      }

      abrirConfiguracionEvento(selectInfo);
    };

    // =========================================================
    // RENDER
    // =========================================================

    return (
      <Box ref={calendarContainerRef} sx={{ position: 'relative' }}>
        {loading && (
          <Box
            sx={{
              position: 'absolute',
              inset: 0,
              backgroundColor: 'rgba(255,255,255,0.7)',
              zIndex: 10,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <CircularProgress />
          </Box>
        )}

        <Card>
          <CardContent
            sx={{
              '& .fc': {
                fontFamily: 'Roboto, sans-serif',
              },
              '& .fc .fc-daygrid-day.blocked-day .fc-daygrid-day-frame': {
                backgroundColor: '#bdbdbd',
                cursor: 'not-allowed',
                opacity: 0.75,
              },
            }}
          >
            <CalendarToolbar
              view={view}
              setView={setView}
              title={title}
              calendarRef={calendarRef}
            />

            <FullCalendar
              ref={calendarRef}
              plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
              initialView="timeGridWeek"
              weekends={false}
              headerToolbar={false}
              locale="es"
              timeZone="local"
              allDaySlot={false}
              slotMinTime="08:00:00"
              slotMaxTime="21:00:00"
              slotDuration="00:30:00"
              selectable={true}
              selectMirror={true}
              selectAllow={permitirSeleccion}
              select={handleSelectSlot}
              events={events}
              dayCellClassNames={(info) =>
                isDayBlocked(info.date) ? ['blocked-day'] : []
              }
              datesSet={(dateInfo) => {
                const raw = dateInfo.view.title;

                const nextTitle = raw.charAt(0).toUpperCase() + raw.slice(1);

                setView(dateInfo.view.type);

                setTitle((currentTitle) =>
                  currentTitle === nextTitle ? currentTitle : nextTitle
                );

                fetchAvailableTimes(dateInfo.startStr, dateInfo.endStr);
              }}
            />
          </CardContent>
        </Card>

        <EventDateConfigurationResponsive
          open={configurationOpen}
          position={configurationPosition}
          onClose={handleCloseConfiguration}
          initialDates={initialDates}
          onEventConfigurationChange={handleConfigurationChange}
          slotsNoDisponibles={slotsNoDisponibles}
          salasIds={salasIds}
          consultarDisponibilidad={consultarDisponibilidad}
        />
      </Box>
    );
  }
);

export default EventAvailabilityCalendar;
