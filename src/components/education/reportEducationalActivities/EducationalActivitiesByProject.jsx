import { useEffect, useMemo, useState } from 'react';
import { Box, Paper, Typography, Alert } from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';

import { authService } from '../../../lib/auth';
import { API_URL } from '../../../services/api';

import ActivitiesByProjectFilters from './ActivitiesByProjectFilters';

const EducationalActivitiesByProject = () => {
  const [proyectos, setProyectos] = useState([]);
  const [actividades, setActividades] = useState([]);

  const [loadingProyectos, setLoadingProyectos] = useState(false);
  const [loadingReporte, setLoadingReporte] = useState(false);

  const [error, setError] = useState('');
  const [mensaje, setMensaje] = useState('');

  useEffect(() => {
    cargarProyectos();
  }, []);

  const cargarProyectos = async () => {
    try {
      setLoadingProyectos(true);

      const response = await authService.authenticatedFetch(
        `${API_URL}/api/v1/ActividadEducativa/proyectos-educativos`
      );

      if (!response.ok) {
        throw new Error('No se pudieron cargar los proyectos educativos.');
      }

      const result = await response.json();

      setProyectos(result.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoadingProyectos(false);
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

  const consultarReporte = async (proyectoId, fechaDesde, fechaHasta) => {
    setError('');
    setMensaje('');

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
      setActividades([]);

      const params = new URLSearchParams({
        fechaDesde: fechaDesdeBackend,
        fechaHasta: fechaHastaBackend,
      });

      if (proyectoId) {
        params.append('proyectoId', proyectoId);
      }

      const response = await authService.authenticatedFetch(
        `${API_URL}/api/v1/Eventos/reporteActividadesEducativasPorProyecto?${params.toString()}`
      );

      if (!response.ok) {
        throw new Error('No se pudo obtener el reporte.');
      }

      const result = await response.json();
      const items = result.data?.items || [];

      setActividades(items);

      if (items.length === 0) {
        setMensaje(
          'No se encontraron actividades educativas para los filtros seleccionados.'
        );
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
        headerName: 'Actividad educativa',
        flex: 1.5,
        minWidth: 180,
        valueGetter: (value) => value || 'Sin título',
      },
      {
        field: 'tipoActividadEducativa',
        headerName: 'Tipo de actividad',
        flex: 1,
        minWidth: 160,
        valueGetter: (value) => value || '-',
      },
      {
        field: 'cantidadAsistentes',
        headerName: 'Asistentes',
        flex: 0.8,
        minWidth: 110,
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
        Reporte de actividades educativas por proyecto
      </Typography>

      <Box sx={{ mt: 2 }}>
        <ActivitiesByProjectFilters
          proyectos={proyectos}
          loadingProyectos={loadingProyectos}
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
        Actividades educativas registradas
      </Typography>

      <DataGrid
        rows={actividades}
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
          noRowsLabel: 'No hay actividades para mostrar',
          footerRowSelected: (count) =>
            count !== 1
              ? `${count.toLocaleString()} filas seleccionadas`
              : `${count.toLocaleString()} fila seleccionada`,
        }}
      />
    </Paper>
  );
};

export default EducationalActivitiesByProject;
