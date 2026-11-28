import { useState } from 'react';
import dayjs from 'dayjs';
import {
  Button,
  Stack,
  MenuItem,
  TextField,
  CircularProgress,
} from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';

const ActivitiesByRoomFilters = ({
  salas,
  loadingSalas,
  loadingReporte,
  onAplicar,
}) => {
  const [salaId, setSalaId] = useState('');
  const [fechaDesde, setFechaDesde] = useState(dayjs().startOf('month'));
  const [fechaHasta, setFechaHasta] = useState(dayjs().endOf('month'));

  const inputSx = {
    '& .MuiInputBase-root': {
      height: 40,
      fontSize: '0.875rem',
    },
    '& .MuiInputLabel-root': {
      fontSize: '0.875rem',
    },
  };

  return (
    <Stack
      direction={{ xs: 'column', md: 'row' }}
      spacing={1.5}
      sx={{
        alignItems: { xs: 'stretch', md: 'center' },
        mb: 2,
      }}
    >
      <TextField
        select
        fullWidth
        size="small"
        label="Sala"
        value={salaId}
        onChange={(e) => setSalaId(e.target.value)}
        disabled={loadingSalas}
        sx={{ flex: 1.5, ...inputSx }}
      >
        {salas.map((sala) => (
          <MenuItem key={sala.id} value={sala.id}>
            {sala.nombre}
          </MenuItem>
        ))}
      </TextField>

      <DatePicker
        label="Fecha desde"
        value={fechaDesde}
        onChange={setFechaDesde}
        format="DD/MM/YYYY"
        slotProps={{
          textField: {
            size: 'small',
            fullWidth: true,
            sx: { flex: 1, ...inputSx },
          },
        }}
      />

      <DatePicker
        label="Fecha hasta"
        value={fechaHasta}
        onChange={setFechaHasta}
        minDate={fechaDesde}
        format="DD/MM/YYYY"
        slotProps={{
          textField: {
            size: 'small',
            fullWidth: true,
            sx: { flex: 1, ...inputSx },
          },
        }}
      />

      <Button
        variant="contained"
        onClick={() =>
          onAplicar(
            salaId,
            fechaDesde?.isValid() ? fechaDesde.format('DD/MM/YYYY') : '',
            fechaHasta
              ? fechaHasta.isValid()
                ? fechaHasta.format('DD/MM/YYYY')
                : 'fecha inválida'
              : ''
          )
        }
        disabled={loadingReporte || loadingSalas}
        sx={{
          minWidth: { xs: '100%', md: 120 },
          height: 34,
          fontSize: '0.8rem',
          whiteSpace: 'nowrap',
        }}
      >
        {loadingReporte ? (
          <CircularProgress size={20} color="inherit" />
        ) : (
          'Aplicar'
        )}
      </Button>
    </Stack>
  );
};

export default ActivitiesByRoomFilters;
