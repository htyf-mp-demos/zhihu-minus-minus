import { Redirect, useLocalSearchParams } from '@/navigation/router';

export default function ArticleAlias() {
  const { id } = useLocalSearchParams();
  return <Redirect href={`/article/${id}`} />;
}

