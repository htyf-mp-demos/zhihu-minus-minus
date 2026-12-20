import { Redirect, useLocalSearchParams } from '@/navigation/router';

export default function AnswerAlias() {
  const { answerId } = useLocalSearchParams();
  return <Redirect href={`/answer/${answerId}`} />;
}

