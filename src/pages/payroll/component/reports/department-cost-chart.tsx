import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { departmentCosts } from "./data";

export const DepartmentCostChart = () => (
  <article className="border border-[#EEEEF4] bg-white p-4 sm:p-6">
    <h2 className="body-md-semibold text-[#1D1A27]">Department Payroll Cost</h2>
    <div className="mt-2 h-[240px]">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={departmentCosts}
            dataKey="share"
            nameKey="name"
            outerRadius={88}
            startAngle={90}
            endAngle={-270}
            stroke="none"
            label={({ name }) => name}
            labelLine={false}
            fontSize={11}>
            {departmentCosts.map((department) => (
              <Cell key={department.name} fill={department.color} />
            ))}
          </Pie>
          <Tooltip formatter={(share) => `${share}%`} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  </article>
);
