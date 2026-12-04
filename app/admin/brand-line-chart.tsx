"use client";

import {
  CategoryScale,
  Chart as ChartJS,
  Filler,
  LinearScale,
  LineElement,
  PointElement,
  Tooltip,
} from "chart.js";
import { Line } from "react-chartjs-2";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Filler);

interface BrandQuantity {
  brand: string;
  count: number;
}

export default function BrandLineChart({ data }: { data: BrandQuantity[] }) {
  return (
    <div className="chartCanvas">
      <Line
        data={{
          labels: data.map(({ brand }) => brand),
          datasets: [{
            label: "Laptops",
            data: data.map(({ count }) => count),
            borderColor: "#176b50",
            backgroundColor: "rgba(23, 107, 80, 0.12)",
            pointBackgroundColor: "#176b50",
            pointRadius: 5,
            tension: 0.32,
            fill: true,
          }],
        }}
        options={{
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: {
            x: { grid: { display: false }, ticks: { color: "#64736e" } },
            y: { beginAtZero: true, ticks: { precision: 0, color: "#64736e" }, grid: { color: "#e8eee8" } },
          },
        }}
      />
    </div>
  );
}
