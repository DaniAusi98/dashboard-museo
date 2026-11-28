import { useParams } from 'react-router-dom';
import CambiarEmailForm from '../components/museumStaff/CambiarEmailForm';

export default function CambiarEmailPage() {
  const { id } = useParams();

  return <CambiarEmailForm userId={id} />;
}
