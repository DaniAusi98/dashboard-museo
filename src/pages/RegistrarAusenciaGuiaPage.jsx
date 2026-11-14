import { Box, Button } from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { useNavigate } from 'react-router-dom';

import FormularioAusenciaGuia from '../components/education/guideavailability/AbsencesForm';

export default function RegistrarAusenciaGuiaPage() {
  const navigate = useNavigate();

  return (
    <Box sx={{ maxWidth: 1000, mx: 'auto', p: { xs: 1, sm: 2 } }}>
      <Button
        startIcon={<ArrowBackIcon />}
        onClick={() => navigate(-1)}
        sx={{ mb: 2 }}
      >
        Volver
      </Button>

      <FormularioAusenciaGuia />
    </Box>
  );
}
