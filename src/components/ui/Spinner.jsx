import { Loader2 } from "lucide-react";

export default function Spinner({ size = "md" }) {
  const s = { sm: "w-4 h-4", md: "w-8 h-8", lg: "w-12 h-12" }[size];
  return (
    <div className="flex items-center justify-center p-8">
      <Loader2 className={`${s} animate-spin text-blue-600`} />
    </div>
  );
}
