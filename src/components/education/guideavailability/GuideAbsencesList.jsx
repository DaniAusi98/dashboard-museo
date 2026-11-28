import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';

import { authService } from '../../../lib/auth';
import { API_URL } from '../../../services/api';

import { useAuth } from '../../../auth/AuthContext';

import {
  Alert,
  Box,
  Button,
  IconButton,
  Stack,
  Tooltip,
  Typography,
} from '@mui/material';

import RefreshIcon from '@mui/icons-material/Refresh';
import AddIcon from '@mui/icons-material/Add';

import { DataGrid } from '@mui/x-data-grid';

export default function GuideAbsencesList() {
  const navigate = useNavigate();
  const { hasPermission } = useAuth();

  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const loadAbsences = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await authService.authenticatedFetch(
        `${API_URL}/api/v1/Guia/getabsences?pageIndex=1&pageSize=100`,
        { method: 'GET' }
      );

      if (!response.ok) {
        throw new Error('No se pudieron obtener las ausencias');
      }

      const data = await response.json();

      setRows(
        (data.data?.items ?? []).map((ausencia, index) => ({
          ...ausencia,
          id: `${ausencia.guiaId}-${ausencia.fechaDesde}-${index}`,
        }))
      );
    } catch (error) {
      setError(error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAbsences();
  }, [loadAbsences]);

  const formatDateTime = (value) => {
    if (!value) return '—';

    return new Intl.DateTimeFormat('es-AR', {
      dateStyle: 'short',
      timeStyle: 'short',
    }).format(new Date(value));
  };

  const columns = [
    {
      field: 'nombreCompleto',
      headerName: 'Guía',
      flex: 1.2,
      minWidth: 170,
      valueGetter: (_, row) =>
        [row.nombreGuia, row.apellidoGuia].filter(Boolean).join(' ') ||
        'No disponible',
    },
    {
      field: 'email',
      headerName: 'Email',
      flex: 1.3,
      minWidth: 210,
      valueGetter: (_, row) => row.email || '—',
    },
    {
      field: 'telefono',
      headerName: 'Teléfono',
      flex: 1,
      minWidth: 140,
      valueGetter: (_, row) => row.telefono || '—',
    },
    {
      field: 'fechaDesde',
      headerName: 'Desde',
      flex: 1,
      minWidth: 160,
      valueFormatter: (value) => formatDateTime(value),
    },
    {
      field: 'fechaHasta',
      headerName: 'Hasta',
      flex: 1,
      minWidth: 160,
      valueFormatter: (value) => formatDateTime(value),
    },
    {
      field: 'motivo',
      headerName: 'Motivo',
      flex: 1.5,
      minWidth: 200,
    },
  ];

  return (
    <Box sx={{ width: '100%' }}>
      {/* Encabezado */}
      <Stack
        sx={{
          flexDirection: { xs: 'column', sm: 'row' },
          justifyContent: 'space-between',
          alignItems: { xs: 'stretch', sm: 'center' },
          gap: 2,
          mb: 2,
        }}
      >
        <Typography variant="h5" fontWeight={600}>
          Ausencias de guías
        </Typography>

        <Stack
          direction="row"
          sx={{
            justifyContent: 'flex-end',
            alignItems: 'center',
            gap: 1,
          }}
        >
          <Tooltip title="Actualizar ausencias">
            <span>
              <IconButton
                onClick={loadAbsences}
                disabled={loading}
                aria-label="Actualizar ausencias"
              >
                <RefreshIcon />
              </IconButton>
            </span>
          </Tooltip>

          {hasPermission('GuideAbsences.CreateAll') && (
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => navigate('/guides/absences/register')}
              sx={{
                bgcolor: '#c1113b',
                '&:hover': { bgcolor: '#9f1032' },
              }}
            >
              Registrar ausencia
            </Button>
          )}
        </Stack>
      </Stack>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error.message}
        </Alert>
      )}

      <DataGrid
        rows={rows}
        columns={columns}
        loading={loading}
        getRowId={(row) => row.id}
        disableRowSelectionOnClick
        pageSizeOptions={[5, 10, 25]}
        initialState={{
          pagination: {
            paginationModel: { pageSize: 10, page: 0 },
          },
        }}
        autoHeight
        sx={{
          '& .MuiDataGrid-cell': {
            display: 'flex',
            alignItems: 'center',
          },
        }}
      />
    </Box>
  );
}
