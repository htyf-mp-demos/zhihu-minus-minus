import { Redirect, useLocalSearchParams } from '@/navigation/router';

export default function PeopleAlias() {
  const { id } = useLocalSearchParams();
  return <Redirect href={`/user/${id}`} />;
}

