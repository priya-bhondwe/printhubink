import { Check, Circle } from "lucide-react";
import { orderStages } from "@/lib/order-status";

interface Props {
  status: string;
}

export default function OrderTimeline({ status }: Props) {
  const currentIndex = orderStages.findIndex((stage) => stage.value === status);

  return (
    <section className="bg-white border border-gray-200 rounded-2xl p-6">
      <h2 className="text-xl font-semibold mb-6">Order Tracking</h2>

      <ol className="space-y-0">
        {orderStages.map((stage, index) => {
          const completed = index < currentIndex;
          const active = index === currentIndex;
          const reached = completed || active;

          return (
            <li
              key={stage.value}
              aria-current={active ? "step" : undefined}
              className="flex gap-4"
            >
              <div className="flex flex-col items-center">
                <div
                  className={`w-9 h-9 shrink-0 rounded-full flex items-center justify-center ${
                    reached
                      ? "bg-[#285943] text-white"
                      : "bg-gray-100 text-gray-400"
                  }`}
                >
                  {completed ? (
                    <Check size={18} aria-hidden="true" />
                  ) : (
                    <Circle size={14} aria-hidden="true" />
                  )}
                </div>

                {index < orderStages.length - 1 && (
                  <div
                    className={`w-0.5 flex-1 min-h-10 ${
                      completed ? "bg-[#285943]" : "bg-gray-200"
                    }`}
                  />
                )}
              </div>

              <div className="pb-7">
                <h3
                  className={`font-semibold ${
                    reached ? "text-[#285943]" : "text-gray-500"
                  }`}
                >
                  {stage.label}

                  {active && (
                    <span className="ml-2 text-xs bg-green-100 text-green-800 px-2 py-1 rounded-full">
                      Current
                    </span>
                  )}
                </h3>

                <p className="text-sm text-gray-500 mt-1">
                  {stage.description}
                </p>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
