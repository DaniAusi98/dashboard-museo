import { useCallback, useEffect, useState } from 'react';
import dayjs from 'dayjs';

import { Box, Paper, Stack, Typography } from '@mui/material';
import ReportPeriodFilter from '../ReportPeriodFilter';
import ActivitiesGrid from '../../mainCalendar/ActivitiesGrid';

export default function ActivitiesReport() {
  const [actividades, setActividades] = useState([]);
  const [loading, setLoading] = useState(false);

  const [fechaDesde, setFechaDesde] = useState(dayjs().startOf('month'));
  const [fechaHasta, setFechaHasta] = useState(null);

  const obtenerActividades = useCallback(async (desde, hasta) => {
    try {
      setLoading(true);

      const params = new URLSearchParams({
        fechaDesde: desde.format('YYYY-MM-DD'),
      });

      if (hasta) {
        params.append('fechaHasta', hasta.format('YYYY-MM-DD'));
      }

      const response = await fetch(
        `https://localhost:7204/api/v1/Actividades/get-all?${params.toString()}`
      );

      if (!response.ok) {
        throw new Error('Error al obtener actividades');
      }

      const result = await response.json();
      const actividades = result.data.items;

      const rows = actividades.map((actividad) => ({
        id: `${actividad.id}-${actividad.horario.inicio}`,
        start: actividad.horario.inicio,
        end: actividad.horario.fin,
        actividad,
      }));

      setActividades(rows);
    } catch (error) {
      console.error('Error al obtener actividades:', error);
      setActividades([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    obtenerActividades(fechaDesde, fechaHasta);
  }, [obtenerActividades]);

  const aplicarPeriodo = (desde, hasta) => {
    setFechaDesde(desde);
    setFechaHasta(hasta);
    obtenerActividades(desde, hasta);
  };

  return (
    <Paper
      elevation={1}
      sx={{
        width: '100%',
        p: 3,
        borderRadius: 2,
        backgroundColor: '#fff',
      }}
    >
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        sx={{
          alignItems: { xs: 'flex-start', sm: 'center' },
          justifyContent: 'space-between',
          gap: 2,
          mb: 3,
        }}
      >
        <Typography variant="h6" fontWeight={600}>
          Actividades
        </Typography>

        <ReportPeriodFilter
          fechaDesdeInicial={fechaDesde}
          fechaHastaInicial={fechaHasta}
          onAplicar={aplicarPeriodo}
        />
      </Stack>

      <Box sx={{ width: '100%' }}>
        <ActivitiesGrid rows={actividades} loading={loading} />
      </Box>
    </Paper>
  );
}
