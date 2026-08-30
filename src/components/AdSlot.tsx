// Placeholder ad slot. Once you're approved for AdSense, set
// NEXT_PUBLIC_ADSENSE_CLIENT_ID and this renders a real unit; until then it
// renders nothing, so the site works fine without it.
export default function AdSlot() {
  const clientId = process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID;
  if (!clientId) return null;

  return (
    <div className="my-6 rounded-lg border border-line/60 bg-panel/50 p-3 text-center text-xs text-gray-500">
      <ins
        className="adsbygoogle"
        style={{ display: "block" }}
        data-ad-client={clientId}
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
    </div>
  );
}
