export function Wordmark({ className = "text-xl" }: { className?: string }) {
  return (
    <span className={`font-extrabold tracking-wider text-white ${className}`}>
      yoru<span className="text-red-400">.</span>
    </span>
  );
}
