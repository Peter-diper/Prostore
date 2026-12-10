"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

type ChartsProps = {
  data: {
    salesData: {
      month: string;
      totalSales: number;
    }[];
  };
};

const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

const compactFormatter = new Intl.NumberFormat("en-US", {
  notation: "compact",
  maximumFractionDigits: 1,
});

const Charts = ({ data: { salesData } }: ChartsProps) => {
  return (
    <div className="w-full space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-2xl font-bold tracking-tight">
            {currencyFormatter.format(
              salesData.reduce((total, item) => total + item.totalSales, 0),
            )}
          </p>
          <p className="text-xs text-muted-foreground">
            Total sales in displayed months
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span className="size-2 rounded-full bg-primary" />
          Monthly revenue
        </div>
      </div>

      <div className="h-[280px] w-full sm:h-[340px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={salesData}
            margin={{
              top: 12,
              right: 8,
              left: -12,
              bottom: 0,
            }}
            barCategoryGap="25%"
          >
            <defs>
              <linearGradient id="salesGradient" x1="0" y1="0" x2="0" y2="1">
                <stop
                  offset="0%"
                  stopColor="hsl(var(--primary))"
                  stopOpacity={1}
                />
                <stop
                  offset="100%"
                  stopColor="hsl(var(--primary))"
                  stopOpacity={0.45}
                />
              </linearGradient>
            </defs>

            <CartesianGrid
              vertical={false}
              stroke="currentColor"
              strokeOpacity={0.08}
              strokeDasharray="4 4"
            />

            <XAxis
              dataKey="month"
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 11, fill: "currentColor" }}
              tickMargin={12}
              interval="preserveStartEnd"
              minTickGap={20}
            />

            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 11, fill: "currentColor" }}
              tickFormatter={(value) => `$${compactFormatter.format(value)}`}
              tickMargin={12}
              width={55}
            />

            <Tooltip
              cursor={{ fill: "currentColor", opacity: 0.05 }}
              content={({ active, payload, label }) => {
                if (!active || !payload?.length) return null;

                const value = Number(payload[0].value ?? 0);

                return (
                  <div className="rounded-xl border bg-background px-4 py-3 shadow-xl">
                    <p className="mb-1 text-xs text-muted-foreground">
                      {label}
                    </p>
                    <p className="text-base font-bold">
                      {currencyFormatter.format(value)}
                    </p>
                  </div>
                );
              }}
            />

            <Bar
              dataKey="totalSales"
              fill="url(#salesGradient)"
              radius={[6, 6, 0, 0]}
              maxBarSize={48}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default Charts;
