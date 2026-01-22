interface NotificationBadgeProps {
  count: number;
  type: 'pedido' | 'chamada';
}

export function NotificationBadge({ count, type }: NotificationBadgeProps) {
  if (count === 0) return null;

  return (
    <div className={`
      inline-flex items-center justify-center
      px-3 py-1 rounded-full text-sm font-bold
      animate-pulse
      ${type === 'pedido'
        ? 'bg-red-500 text-white'
        : 'bg-blue-500 text-white'
      }
    `}>
      {count}
    </div>
  );
}
