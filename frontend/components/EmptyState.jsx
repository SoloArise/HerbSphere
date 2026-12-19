import React, { memo } from "react";
import { Sprout } from "lucide-react";

function EmptyState({
  title = "No Items Found",
  message = "Get started by creating a new item in your inventory or dashboard.",
  actionLabel = "Add Item",
  onAction,
  icon: Icon = Sprout,
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center shadow-sm font-mono max-w-lg mx-auto">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-herb-50 text-herb-600 mb-4 border border-herb-100">
        <Icon size={22} />
      </div>

      <h3 className="text-sm font-bold text-slate-800 tracking-wide">
        {title}
      </h3>
      
      <p className="mt-2 text-xs text-slate-500 leading-relaxed max-w-sm">
        {message}
      </p>

      {onAction && (
        <div className="mt-6">
          <button
            type="button"
            onClick={onAction}
            className="rounded-full bg-herb-600 text-white px-5 py-2 text-xs font-bold transition hover:bg-herb-700 focus:outline-none focus:ring-2 focus:ring-herb-500 focus:ring-offset-2 cursor-pointer shadow-sm"
          >
            [ {actionLabel} ]
          </button>
        </div>
      )}
    </div>
  );
}

export default memo(EmptyState);
