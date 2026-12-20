import { Redirect, useLocalSearchParams } from '@/navigation/router';

export default function QuestionsAlias() {
  const { id } = useLocalSearchParams();
  return <Redirect href={`/question/${id}`} />;
}

