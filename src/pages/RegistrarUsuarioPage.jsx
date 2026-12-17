import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded';
import { Box, IconButton } from '@mui/material';
import { Link } from 'react-router-dom';

import { SignUpStaffMuseum } from '../components/usuariosMuseo/RegistrationForm';

export default function RegistrarUsuarioPage() {
  return (
    <Box sx={{ position: 'relative', minHeight: '100vh' }}>
      <IconButton
        component={Link}
        to="/usersManagement"
        aria-label="Volver a la lista de usuarios"
        sx={{ position: 'absolute', top: 2, left: 2, zIndex: 1 }}
      >
        <ArrowBackRoundedIcon />
      </IconButton>
      <SignUpStaffMuseum />
    </Box>
  );
}
