import { useEffect, useMemo, useState } from 'react';
import { Box, Paper, Typography, Alert } from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import { authService } from '../../lib/auth';
import { API_URL } from '../../services/api';
import ActivitiesByRoomFilters from '../report/reportActivities/ActivitiesByRoomFilters';

const EventsByRoom = () => {
  const [salas, setSalas] = useState([]);
  const [eventos, setEventos] = useState([]);

  const [loadingSalas, setLoadingSalas] = useState(false);
  const [loadingReporte, setLoadingReporte] = useState(false);

  const [error, setError] = useState('');
  const [mensaje, setMensaje] = useState('');

  useEffect(() => {
    cargarSalas();
  }, []);

  const cargarSalas = async () => {
    try {
      setLoadingSalas(true);

      const response = await authService.authenticatedFetch(
        `${API_URL}/api/v1/Sala/get-all?pageIndex=1&pageSize=100`
      );

      if (!response.ok) {
        throw new Error('No se pudieron cargar las salas.');
      }

      const result = await response.json();
      setSalas(result.data?.items || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoadingSalas(false);
    }
  };

  const convertirFechaBackend = (fecha) => {
    if (!fecha) return '';

    const partes = fecha.split('/');

    if (partes.length !== 3) return null;

    const [dia, mes, anio] = partes;

    if (dia.length !== 2 || mes.length !== 2 || anio.length !== 4) {
      return null;
    }

    const diaNumero = Number(dia);
    const mesNumero = Number(mes);
    const anioNumero = Number(anio);

    const fechaDate = new Date(anioNumero, mesNumero - 1, diaNumero);

    if (
      fechaDate.getFullYear() !== anioNumero ||
      fechaDate.getMonth() !== mesNumero - 1 ||
      fechaDate.getDate() !== diaNumero
    ) {
      return null;
    }

    return `${anio}-${mes}-${dia}`;
  };

  const consultarReporte = async (salaId, fechaDesde, fechaHasta) => {
    setError('');
    setMensaje('');

    if (!salaId) {
      setError('Debés seleccionar una sala.');
      return;
    }

    if (!fechaDesde) {
      setError('Debés seleccionar una fecha desde.');
      return;
    }

    const fechaDesdeBackend = convertirFechaBackend(fechaDesde);
    const fechaHastaBackend = convertirFechaBackend(fechaHasta);

    if (!fechaDesdeBackend) {
      setError('La fecha desde no es válida. Usá el formato dd/mm/aaaa.');
      return;
    }

    if (fechaHasta && !fechaHastaBackend) {
      setError('La fecha hasta no es válida. Usá el formato dd/mm/aaaa.');
      return;
    }

    if (fechaHastaBackend && fechaHastaBackend < fechaDesdeBackend) {
      setError('La fecha hasta no puede ser anterior a la fecha desde.');
      return;
    }

    try {
      setLoadingReporte(true);
      setEventos([]);

      const params = new URLSearchParams({
        salaId,
        fechaDesde: fechaDesdeBackend,
      });

      if (fechaHastaBackend) {
        params.append('fechaHasta', fechaHastaBackend);
      }

      const response = await authService.authenticatedFetch(
        `${API_URL}/api/v1/Eventos/events-byroom?${params.toString()}`
      );

      if (!response.ok) {
        throw new Error('No se pudo obtener el reporte.');
      }

      const result = await response.json();
      const items = result.data?.items || [];

      setEventos(items);

      if (items.length === 0) {
        setMensaje('No se encontraron eventos para los filtros seleccionados.');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoadingReporte(false);
    }
  };

  const columnas = useMemo(
    () => [
      {
        field: 'inicio',
        headerName: 'Fecha inicio',
        flex: 1,
        minWidth: 170,
        valueGetter: (_, row) =>
          row.horario?.inicio
            ? new Date(row.horario.inicio).toLocaleString('es-AR')
            : '-',
      },
      {
        field: 'fin',
        headerName: 'Fecha fin',
        flex: 1,
        minWidth: 170,
        valueGetter: (_, row) =>
          row.horario?.fin
            ? new Date(row.horario.fin).toLocaleString('es-AR')
            : '-',
      },
      {
        field: 'titulo',
        headerName: 'Evento',
        flex: 1.5,
        minWidth: 180,
        valueGetter: (value) => value || 'Sin título',
      },
      {
        field: 'tipoEvento',
        headerName: 'Tipo de evento',
        flex: 1,
        minWidth: 160,
        valueGetter: (value) => value || '-',
      },
      {
        field: 'cantidadPersonas',
        headerName: 'Personas',
        flex: 0.7,
        minWidth: 100,
        valueGetter: (value) => value ?? '-',
      },
      {
        field: 'estado',
        headerName: 'Estado',
        flex: 0.8,
        minWidth: 130,
      },
    ],
    []
  );

  return (
    <Paper
      elevation={1}
      sx={{
        width: '100%',
        p: 2,
        borderRadius: 2,
        backgroundColor: 'background.paper',
      }}
    >
      <Typography variant="h5" fontWeight={600} mb={2}>
        Reporte de eventos por sala
      </Typography>

      <Box sx={{ mt: 2 }}>
        <ActivitiesByRoomFilters
          salas={salas}
          loadingSalas={loadingSalas}
          loadingReporte={loadingReporte}
          onAplicar={consultarReporte}
        />
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {mensaje && (
        <Alert severity="info" sx={{ mb: 2 }}>
          {mensaje}
        </Alert>
      )}

      <Typography variant="h6" fontWeight={600} mb={2}>
        Eventos registrados
      </Typography>

      <DataGrid
        rows={eventos}
        columns={columnas}
        loading={loadingReporte}
        getRowId={(row) => `${row.id}-${row.horario?.inicio}`}
        autoHeight
        pageSizeOptions={[5, 10, 25]}
        initialState={{
          pagination: {
            paginationModel: { pageSize: 10, page: 0 },
          },
        }}
        disableRowSelectionOnClick
        localeText={{
          noRowsLabel: 'No hay eventos para mostrar',
          footerRowSelected: (count) =>
            count !== 1
              ? `${count.toLocaleString()} filas seleccionadas`
              : `${count.toLocaleString()} fila seleccionada`,
        }}
      />
    </Paper>
  );
};

export default EventsByRoom;
