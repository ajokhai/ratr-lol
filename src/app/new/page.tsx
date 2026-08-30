import UploadForm from "@/components/UploadForm";

export const metadata = {
  title: "Post to Ratr — Rate My Everything",
  description: "Upload your photo, pick a category, and get instantly roasted by AI and rated by the community.",
};

export default function GlobalNewPostPage() {
  return (
    <div className="container-page py-10 max-w-lg">
      <h1 className="text-2xl font-black text-white flex items-center gap-2">
        <span>📸 Post & Get Roasted</span>
      </h1>
      <p className="text-gray-400 text-sm mt-1">
        Choose your category, drop a photo, and see how you rank. No sign up required.
      </p>
      <UploadForm />
    </div>
  );
}
