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

interface BrandQuantity {
  brand: string;
  count: number;
}

export default function BrandBarChart({ data }: { data: BrandQuantity[] }) {
  return (
    <div className="chartCanvas">
      <ResponsiveContainer height="100%" width="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, left: -18, bottom: 4 }}>
          <CartesianGrid stroke="#e8eee8" strokeDasharray="3 3" vertical={false} />
          <XAxis axisLine={false} dataKey="brand" tickLine={false} tick={{ fill: "#64736e", fontSize: 12 }} />
          <YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fill: "#64736e", fontSize: 11 }} />
          <Tooltip cursor={{ fill: "#f4f7f3" }} />
          <Bar dataKey="count" fill="#176b50" name="Laptops" radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
