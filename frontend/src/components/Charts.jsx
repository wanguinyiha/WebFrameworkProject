import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import "./Charts.css";

const PALETTE = [
  "var(--chart-1)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
  "var(--chart-5)",
  "var(--chart-6)",
];

function EmptyChart({ message }) {
  return <div className="chart-empty">{message}</div>;
}

// Three responsive charts that summarise the registrations:
// 1. line  - registrations over the last months
// 2. bar   - registrations per event category
// 3. pie   - registrations per department
export default function Charts({ byMonth, byCategory, byDepartment }) {
  const hasData =
    (byMonth && byMonth.length) || (byCategory && byCategory.length) || (byDepartment && byDepartment.length);

  if (!hasData) {
    return <EmptyChart message="No registration data yet. Add a few registrations to see the charts." />;
  }

  return (
    <div className="charts-grid">
      <div className="card chart-card">
        <h3 className="card-title">Registrations over time</h3>
        {byMonth && byMonth.length ? (
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={byMonth} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="month" stroke="var(--muted)" fontSize={12} />
              <YAxis stroke="var(--muted)" fontSize={12} allowDecimals={false} />
              <Tooltip
                contentStyle={{
                  background: "var(--surface)",
                  border: "1px solid var(--border)",
                  borderRadius: 8,
                  color: "var(--text)",
                }}
              />
              <Line type="monotone" dataKey="count" name="Registrations" stroke="var(--chart-1)" strokeWidth={3} dot={{ r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <EmptyChart message="No activity in the last 6 months." />
        )}
      </div>

      <div className="card chart-card">
        <h3 className="card-title">Registrations by event category</h3>
        {byCategory && byCategory.length ? (
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={byCategory} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="name" stroke="var(--muted)" fontSize={11} />
              <YAxis stroke="var(--muted)" fontSize={12} allowDecimals={false} />
              <Tooltip
                cursor={{ fill: "var(--surface-2)" }}
                contentStyle={{
                  background: "var(--surface)",
                  border: "1px solid var(--border)",
                  borderRadius: 8,
                  color: "var(--text)",
                }}
              />
              <Bar dataKey="value" name="Registrations" radius={[6, 6, 0, 0]}>
                {byCategory.map((entry, index) => (
                  <Cell key={entry.name} fill={PALETTE[index % PALETTE.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <EmptyChart message="No category data yet." />
        )}
      </div>

      <div className="card chart-card">
        <h3 className="card-title">Registrations by department</h3>
        {byDepartment && byDepartment.length ? (
          <ResponsiveContainer width="100%" height={240}>
            <PieChart>
              <Pie
                data={byDepartment}
                dataKey="value"
                nameKey="name"
                innerRadius={45}
                outerRadius={80}
                paddingAngle={3}
              >
                {byDepartment.map((entry, index) => (
                  <Cell key={entry.name} fill={PALETTE[index % PALETTE.length]} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  background: "var(--surface)",
                  border: "1px solid var(--border)",
                  borderRadius: 8,
                  color: "var(--text)",
                }}
              />
              <Legend wrapperStyle={{ fontSize: 12 }} />
            </PieChart>
          </ResponsiveContainer>
        ) : (
          <EmptyChart message="No department data yet." />
        )}
      </div>
    </div>
  );
}
