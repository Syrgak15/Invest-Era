import React, { useEffect } from "react";
import { useMediaQuery } from "react-responsive";
import { Table, Card } from "antd";
import type { ColumnsType } from "antd/es/table";
import {
    PieChart,
    Pie,
    Cell,
    ResponsiveContainer,
    Legend, Tooltip,
} from "recharts";
import "./ShareComponent.scss";

interface Shareholder {
    holder: string;
    share_percent: number;
}

const columns: ColumnsType<Shareholder> = [
    {
        title: "Держатель акции",
        dataIndex: "holder",
        key: "holder",
    },
    {
        title: "% Доли",
        dataIndex: "share_percent",
        key: "share_percent",
        render: (value: number) => value.toFixed(2),
    },
];

const COLORS = [
    "#40a9ff",
    "#ff4d4f",
    "#faad14",
    "#52c41a",
    "#9254de",
    "#13c2c2"
];

const currentDate = new Date();

const renderLegend = (props: any) => {
    const { payload } = props;
    return (
        <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
            {payload?.map((entry: any, index: number) => (
                <li
                    key={`item-${index}`}
                    style={{
                        display: "flex",
                        alignItems: "center",
                        marginBottom: "12px",
                    }}
                >
          <span
              style={{
                  display: "inline-block",
                  width: 12,
                  height: 12,
                  backgroundColor: entry.color,
                  borderRadius: "50%",
                  marginRight: 8,
              }}
          />
                    <span>{entry.value}</span>
                </li>
            ))}
        </ul>
    );
};

const Shareholders: React.FC = () => {
    const [data, setData] = React.useState<Shareholder[]>([]);
    const isMobile = useMediaQuery({ maxWidth: 767 });
    const isTablet = useMediaQuery({ minWidth: 768, maxWidth: 1023 });
    const isMedium = useMediaQuery({ minWidth: 1024, maxWidth: 1279 });
    const isLarge = useMediaQuery({ minWidth: 1280 });

    const innerRadius = isMobile
        ? 70
        : isTablet
            ? 55
            : isMedium
                ? 55
                : isLarge
                    ? 85
                    : 80;

    const outerRadius = isMobile
        ? 120
        : isTablet
            ? 100
            : isMedium
                ? 100
                : isLarge
                    ? 150
                    : 130;


    useEffect(() => {
        const fetchData = async () => {
            try {
                const req = await fetch("/api/shareholders/SBER/");
                if (!req.ok) {
                    throw new Error();
                }
                const res = await req.json();

                const aggregated = Object.values(
                    (res.SBER as Shareholder[]).reduce((acc, item) => {
                        const key = item.holder;
                        const value = typeof item.share_percent === "string"
                            ? parseFloat(item.share_percent)
                            : item.share_percent;

                        if (!acc[key]) {
                            acc[key] = { holder: item.holder, share_percent: value };
                        } else {
                            acc[key].share_percent += value;
                        }

                        return acc;
                    }, {} as Record<string, Shareholder>)
                );

                setData(aggregated);
            } catch (e) {
                console.error(e);
            }
        };

        fetchData();
    }, []);

    return (
        <Card className="shareholders-card" bordered={false}>
            <h2 className="title">Структура акционеров</h2>
            <div className="content">
                <div className="table-wrapper">
                    <Table
                        dataSource={data}
                        columns={columns}
                        pagination={false}
                        bordered
                        rowClassName="table-row"
                        rowKey="holder"
                    />
                    <p className="update-date">
                        Дата последнего обновления этой структуры:{" "}
                        {currentDate.toLocaleDateString()}
                    </p>
                </div>

                <div className="chart-wrapper">
                    <ResponsiveContainer width="100%" height={360}>
                        <PieChart>
                            <Pie
                                data={data}
                                dataKey="share_percent"
                                nameKey="holder"
                                cx="50%"
                                cy="50%"
                                innerRadius={innerRadius}
                                outerRadius={outerRadius}
                                paddingAngle={3}
                            >
                                {data.map((entry, index) => (
                                    <Cell
                                        key={`cell-${index}`}
                                        fill={COLORS[index % COLORS.length]}
                                    />
                                ))}
                            </Pie>
                            <Tooltip
                                formatter={(value, name) =>
                                    [`${value}`,name]
                            }
                            />
                            <Legend
                                layout="vertical"
                                align="right"
                                verticalAlign="middle"
                                content={renderLegend}
                            />
                        </PieChart>
                    </ResponsiveContainer>
                </div>
            </div>
        </Card>
    );
};

export default Shareholders;
