type ProductStatusBadgeProps = {
  isActive: boolean
}

export function ProductStatusBadge({ isActive }: ProductStatusBadgeProps) {
  return (
    <span
      className={`rounded-full px-2 py-0.5 text-xs ${
        isActive
          ? "bg-emerald-600/15 text-emerald-400"
          : "bg-white/10 text-white/40"
      }`}
    >
      {isActive ? "Active" : "Inactive"}
    </span>
  )
}