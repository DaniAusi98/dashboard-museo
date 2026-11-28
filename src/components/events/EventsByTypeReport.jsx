import { useEffect, useState } from 'react';

import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import useMediaQuery from '@mui/material/useMediaQuery';

import { BarChart } from '@mui/x-charts/BarChart';

import { getEventsByType } from '../events/eventsService';

export default function EventsByTypeReport({ fechaDesde, fechaHasta }) {
  const [data, setData] = useState([]);

  const isMobile = useMediaQuery('(max-width:600px)');

  const axisWidth = isMobile ? 120 : 160;

  useEffect(() => {
    const loadReport = async () => {
      if (!fechaDesde || !fechaHasta) {
        return;
      }

      try {
        const response = await getEventsByType(
          fechaDesde.format('YYYY-MM-DD'),
          fechaHasta.format('YYYY-MM-DD')
        );

        console.log('Respuesta reporte eventos por tipo:', response);

        setData(response.data.items);
      } catch (error) {
        console.error('Error al cargar el reporte de eventos por tipo:', error);
      }
    };

    loadReport();
  }, [fechaDesde, fechaHasta]);

  if (!data.length) {
    return null;
  }

  return (
    <Box
      sx={{
        width: '100%',
        backgroundColor: 'white',
        borderRadius: 2,
        p: 2,
        mt: 3,
      }}
    >
      <Typography variant="h6" sx={{ mb: 2 }}>
        Eventos por tipo
      </Typography>

      <BarChart
        dataset={data}
        layout="horizontal"
        height={600}
        margin={{
          left: 0,
          right: 0,
        }}
        yAxis={[
          {
            scaleType: 'band',
            dataKey: 'tipoEvento',
            width: axisWidth,
          },
        ]}
        xAxis={[
          {
            min: 0,
            tickMinStep: 1,
          },
        ]}
        series={[
          {
            dataKey: 'cantidadEventos',
            label: 'Eventos',
          },
        ]}
      />
    </Box>
  );
}
