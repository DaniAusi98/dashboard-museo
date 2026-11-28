import { useParams } from 'react-router-dom';
import EditPersonalMuseoForm from '../components/museumStaff/EditPersonalMuseoForm';

export default function EditPersonalMuseoPage() {
  const { id } = useParams();

  return <EditPersonalMuseoForm id={id} />;
}
