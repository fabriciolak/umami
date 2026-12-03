import { Editor } from '@/editor/Editor';

export default async function EditorPage({ params }: { params: Promise<{ siteId: string }> }) {
  const { siteId } = await params;
  return <Editor siteId={siteId} />;
}
