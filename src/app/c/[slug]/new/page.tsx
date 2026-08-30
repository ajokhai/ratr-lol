import { notFound } from "next/navigation";
import { getCategory } from "@/lib/categories";
import UploadForm from "@/components/UploadForm";

export default function NewPostPage({ params }: { params: { slug: string } }) {
  const category = getCategory(params.slug);
  if (!category || !category.enabled) notFound();

  return (
    <div className="container-page py-10 max-w-lg">
      <h1 className="text-2xl font-bold">
        {category.emoji} Post to {category.name}
      </h1>
      <p className="text-gray-400 text-sm mt-1">
        No account needed. One photo, {category.aiPersona.split(",")[0]} roasts it, the community
        rates it.
      </p>
      <UploadForm categorySlug={category.slug} />
    </div>
  );
}
