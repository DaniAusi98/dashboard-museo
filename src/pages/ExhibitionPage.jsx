import { useCallback, useEffect, useState } from 'react';
import dayjs from 'dayjs';

import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';

import ReportPeriodFilter from '../components/report/ReportPeriodFilter';
import MuestrasGrid from '../components/events/MuestrasGrid';

import { getMuestrasTemporalesReport } from '../components/events/eventsService';

export default function ExhibitionPage() {
  const [fechaDesde, setFechaDesde] = useState(dayjs().startOf('month'));
  const [fechaHasta, setFechaHasta] = useState(dayjs().endOf('month'));

  const [muestras, setMuestras] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchMuestras = useCallback(async (desde, hasta) => {
    try {
      setLoading(true);

      const response = await getMuestrasTemporalesReport(desde, hasta);

      setMuestras(response.data.items);
    } catch (error) {
      console.error('Error cargando muestras temporales:', error);
      setMuestras([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const desde = fechaDesde.format('YYYY-MM-DD');
    const hasta = fechaHasta ? fechaHasta.format('YYYY-MM-DD') : null;

    fetchMuestras(desde, hasta);
  }, [fechaDesde, fechaHasta, fetchMuestras]);

  const aplicarPeriodo = (desde, hasta) => {
    setFechaDesde(desde);
    setFechaHasta(hasta);
  };

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <Box sx={{ width: '100%', mt: 2 }}>
        <Typography variant="h5" sx={{ mb: 3 }}>
          Muestras Temporales
        </Typography>

        <Box
          sx={{
            width: '100%',
            bgcolor: '#fff',
            p: 2,
            borderRadius: 1,
          }}
        >
          <Box
            sx={{
              display: 'flex',
              flexDirection: {
                xs: 'column',
                sm: 'row',
              },
              alignItems: 'center',
              justifyContent: {
                xs: 'center',
                sm: 'space-between',
              },
              gap: 1,
              mb: 3,
            }}
          >
            <Typography variant="h6">Periodo:</Typography>

            <ReportPeriodFilter
              fechaDesdeInicial={fechaDesde}
              fechaHastaInicial={fechaHasta}
              onAplicar={aplicarPeriodo}
            />
          </Box>

          <MuestrasGrid rows={muestras} loading={loading} />
        </Box>
      </Box>
    </LocalizationProvider>
  );
}
